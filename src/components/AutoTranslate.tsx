/**
 * AutoTranslate — runtime DOM translation layer.
 *
 * Watches the rendered DOM, collects French text nodes, batches them to the
 * `translate-batch` edge function (Lovable AI Gateway → Gemini Flash), caches
 * results per-language in localStorage, and swaps text in place. Switching
 * language re-runs instantly from cache for already-seen strings.
 *
 * Original French text is preserved on each Text node via a WeakMap so we can
 * restore on revert to 'fr' or re-translate to another target language.
 */
import { useEffect, useRef } from "react";
import { useLanguage } from "@/components/MultiLanguageSupport";
import { supabase } from "@/integrations/supabase/client";

const SOURCE_LANG = "fr";
const CACHE_PREFIX = "wezon:tr:";
const MAX_BATCH = 80;
const DEBOUNCE_MS = 350;

// Tags whose textContent must never be touched.
const SKIP_TAGS = new Set([
  "SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "INPUT",
  "SVG", "PATH", "CANVAS", "IFRAME", "VIDEO", "AUDIO",
]);

const originalText = new WeakMap<Text, string>();
const seenNodes = new WeakSet<Text>();

const hasLetter = (s: string) => /[A-Za-zÀ-ÿ\u00C0-\u017F]/.test(s);

function shouldTranslateNode(node: Text): boolean {
  const text = node.nodeValue ?? "";
  if (text.trim().length < 2) return false;
  if (!hasLetter(text)) return false;
  let p: Node | null = node.parentNode;
  while (p && p instanceof Element) {
    if (SKIP_TAGS.has(p.tagName)) return false;
    if (p.hasAttribute("data-no-translate")) return false;
    if (p.getAttribute("contenteditable") === "true") return false;
    p = p.parentNode;
  }
  return true;
}

function collectTextNodes(root: Node): Text[] {
  const out: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => shouldTranslateNode(n as Text) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  let cur: Node | null = walker.nextNode();
  while (cur) {
    out.push(cur as Text);
    cur = walker.nextNode();
  }
  return out;
}

function loadCache(lang: string): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(CACHE_PREFIX + lang) || "{}");
  } catch { return {}; }
}
function saveCache(lang: string, cache: Record<string, string>) {
  try { localStorage.setItem(CACHE_PREFIX + lang, JSON.stringify(cache)); } catch { /* quota */ }
}

async function fetchTranslations(texts: string[], targetLang: string): Promise<string[]> {
  try {
    const { data, error } = await supabase.functions.invoke("translate-batch", {
      body: { texts, targetLang, sourceLang: SOURCE_LANG },
    });
    if (error) throw error;
    const arr = (data as any)?.translations;
    if (Array.isArray(arr) && arr.length === texts.length) return arr;
    return texts;
  } catch (e) {
    console.warn("[AutoTranslate] batch failed", e);
    return texts;
  }
}

export const AutoTranslate = () => {
  const { currentLanguage } = useLanguage();
  const langRef = useRef(currentLanguage);
  const inFlightRef = useRef(false);
  const pendingRef = useRef(false);
  const observerRef = useRef<MutationObserver | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    langRef.current = currentLanguage;

    const runPass = async () => {
      const lang = langRef.current;
      const nodes = collectTextNodes(document.body);

      // Capture originals for any new nodes (always — even when lang === 'fr')
      for (const n of nodes) {
        if (!originalText.has(n)) {
          originalText.set(n, n.nodeValue ?? "");
        }
        seenNodes.add(n);
      }

      // Revert to French → restore originals
      if (lang === SOURCE_LANG) {
        for (const n of nodes) {
          const orig = originalText.get(n);
          if (orig != null && n.nodeValue !== orig) n.nodeValue = orig;
        }
        return;
      }

      const cache = loadCache(lang);
      const missingSet = new Map<string, Text[]>(); // original → nodes
      // First pass: apply cached translations
      for (const n of nodes) {
        const orig = originalText.get(n);
        if (orig == null) continue;
        const key = orig.trim();
        if (!key) continue;
        const cached = cache[key];
        if (cached != null) {
          // Preserve leading/trailing whitespace
          const leading = orig.match(/^\s*/)?.[0] ?? "";
          const trailing = orig.match(/\s*$/)?.[0] ?? "";
          const next = leading + cached + trailing;
          if (n.nodeValue !== next) n.nodeValue = next;
        } else {
          if (!missingSet.has(key)) missingSet.set(key, []);
          missingSet.get(key)!.push(n);
        }
      }

      const missingKeys = Array.from(missingSet.keys());
      if (missingKeys.length === 0) return;

      // Batch in chunks
      for (let i = 0; i < missingKeys.length; i += MAX_BATCH) {
        const chunk = missingKeys.slice(i, i + MAX_BATCH);
        const translations = await fetchTranslations(chunk, lang);
        // Bail if user switched language mid-flight
        if (langRef.current !== lang) return;
        for (let j = 0; j < chunk.length; j++) {
          const key = chunk[j];
          const tr = translations[j] ?? key;
          cache[key] = tr;
          const targets = missingSet.get(key) ?? [];
          for (const n of targets) {
            const orig = originalText.get(n) ?? "";
            const leading = orig.match(/^\s*/)?.[0] ?? "";
            const trailing = orig.match(/\s*$/)?.[0] ?? "";
            const next = leading + tr + trailing;
            if (n.nodeValue !== next) n.nodeValue = next;
          }
        }
        saveCache(lang, cache);
      }
    };

    const schedule = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        if (inFlightRef.current) { pendingRef.current = true; return; }
        inFlightRef.current = true;
        try { await runPass(); } finally {
          inFlightRef.current = false;
          if (pendingRef.current) { pendingRef.current = false; schedule(); }
        }
      }, DEBOUNCE_MS);
    };

    // Initial pass
    schedule();

    // RTL toggle for Arabic
    document.documentElement.dir = currentLanguage === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = currentLanguage;

    // Observe DOM mutations
    if (!observerRef.current) {
      observerRef.current = new MutationObserver(() => schedule());
      observerRef.current.observe(document.body, {
        childList: true, subtree: true, characterData: true,
      });
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentLanguage]);

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
      observerRef.current = null;
    };
  }, []);

  return null;
};

export default AutoTranslate;
