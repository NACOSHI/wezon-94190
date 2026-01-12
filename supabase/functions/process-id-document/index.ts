import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
}

// Validate file type to prevent malicious uploads
function isValidImageType(file: File): boolean {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
  return allowedTypes.includes(file.type);
}

// Generate secure random filename
function generateSecureFilename(userId: string, extension: string): string {
  const timestamp = Date.now();
  const randomBytes = crypto.getRandomValues(new Uint8Array(16));
  const randomHex = Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
  return `${userId}_${timestamp}_${randomHex}.${extension}`;
}

serve(async (req) => {
  const requestId = crypto.randomUUID();
  console.log(`[${requestId}] Processing ID document request`);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Verify authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      console.log(`[${requestId}] Missing authorization header`);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      )
    }

    // Verify the JWT token
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      console.log(`[${requestId}] Invalid token: ${authError?.message}`);
      return new Response(
        JSON.stringify({ error: 'Invalid authentication' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      )
    }

    const formData = await req.formData()
    const file = formData.get('file') as File
    const documentType = formData.get('documentType') as string
    const userId = formData.get('userId') as string

    // Security: Verify the userId matches the authenticated user
    if (userId !== user.id) {
      console.log(`[${requestId}] User ID mismatch: ${userId} vs ${user.id}`);
      return new Response(
        JSON.stringify({ error: 'Unauthorized: User ID mismatch' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
      )
    }

    if (!file || !documentType || !userId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Validate document type
    const validDocTypes = ['national_id', 'electoral_card', 'passport'];
    if (!validDocTypes.includes(documentType)) {
      console.log(`[${requestId}] Invalid document type: ${documentType}`);
      return new Response(
        JSON.stringify({ error: 'Invalid document type' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Validate file type
    if (!isValidImageType(file)) {
      console.log(`[${requestId}] Invalid file type: ${file.type}`);
      return new Response(
        JSON.stringify({ error: 'Invalid file type. Only images are allowed.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      console.log(`[${requestId}] File too large: ${file.size} bytes`);
      return new Response(
        JSON.stringify({ error: 'File too large. Maximum size is 10MB.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    console.log(`[${requestId}] Processing ${documentType} document for user ${userId}`)

    // Convert file to base64 for OCR processing
    const arrayBuffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    const base64String = btoa(String.fromCharCode(...uint8Array))

    // Generate secure filename
    const fileExtension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = generateSecureFilename(userId, fileExtension);
    const filePath = `id-documents/${fileName}`

    // Store file in Supabase Storage (private bucket)
    const { data: uploadData, error: uploadError } = await supabaseClient.storage
      .from('documents')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      console.error(`[${requestId}] Upload error:`, uploadError)
      throw new Error('Failed to upload document')
    }

    console.log(`[${requestId}] Document uploaded to: ${filePath}`);

    // SECURITY FIX: Use signed URL instead of public URL
    // Signed URLs expire and cannot be shared permanently
    const { data: signedUrlData, error: signedUrlError } = await supabaseClient.storage
      .from('documents')
      .createSignedUrl(filePath, 3600); // 1 hour expiry

    if (signedUrlError) {
      console.error(`[${requestId}] Signed URL error:`, signedUrlError);
      // Don't fail - we still have the file path
    }

    // Simulate OCR processing (replace with actual OCR service)
    const extractedData = await simulateOCR(base64String, documentType)

    console.log(`[${requestId}] OCR processing completed`);

    // Log security event
    await supabaseClient.rpc('log_security_event', {
      p_action: 'id_document_uploaded',
      p_event_type: 'document_upload',
      p_event_category: 'verification',
      p_resource_type: 'id_verification',
      p_resource_id: userId,
      p_risk_level: 'medium',
      p_status: 'success',
      p_details: { document_type: documentType, file_path: filePath }
    });

    return new Response(
      JSON.stringify({
        success: true,
        // Return the file path, NOT a public URL
        documentPath: filePath,
        // Temporary signed URL for immediate preview (expires in 1 hour)
        temporaryPreviewUrl: signedUrlData?.signedUrl || null,
        extractedData,
        message: 'Document processed successfully'
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'X-Request-ID': requestId
        } 
      }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Processing failed', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})

async function simulateOCR(base64Image: string, documentType: string) {
  // This is a simulation - replace with actual OCR integration
  await new Promise(resolve => setTimeout(resolve, 2000)) // Simulate processing time
  
  const mockData = {
    national_id: {
      fullName: "EXTRACTION_PENDING",
      idNumber: "EXTRACTION_PENDING", 
      dateOfBirth: "EXTRACTION_PENDING",
      placeOfBirth: "EXTRACTION_PENDING",
      nationality: "EXTRACTION_PENDING",
      issueDate: "EXTRACTION_PENDING",
      expiryDate: "EXTRACTION_PENDING"
    },
    electoral_card: {
      fullName: "EXTRACTION_PENDING",
      electoralNumber: "EXTRACTION_PENDING",
      region: "EXTRACTION_PENDING",
      commune: "EXTRACTION_PENDING",
      centerName: "EXTRACTION_PENDING"
    },
    passport: {
      fullName: "EXTRACTION_PENDING",
      passportNumber: "EXTRACTION_PENDING",
      nationality: "EXTRACTION_PENDING",
      dateOfBirth: "EXTRACTION_PENDING",
      placeOfBirth: "EXTRACTION_PENDING",
      issueDate: "EXTRACTION_PENDING",
      expiryDate: "EXTRACTION_PENDING"
    }
  }

  return {
    documentType,
    confidence: 0.85,
    extractedFields: mockData[documentType as keyof typeof mockData] || {},
    processingNotes: "Document received and queued for manual verification by admin team",
    requiresManualReview: true
  }
}