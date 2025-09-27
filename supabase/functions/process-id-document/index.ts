import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const formData = await req.formData()
    const file = formData.get('file') as File
    const documentType = formData.get('documentType') as string
    const userId = formData.get('userId') as string

    if (!file || !documentType || !userId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    console.log(`Processing ${documentType} document for user ${userId}`)

    // Convert file to base64 for OCR processing
    const arrayBuffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    const base64String = btoa(String.fromCharCode(...uint8Array))

    // Store file in Supabase Storage
    const fileExtension = file.name.split('.').pop()
    const fileName = `${userId}_${Date.now()}.${fileExtension}`
    const filePath = `id-documents/${fileName}`

    const { data: uploadData, error: uploadError } = await supabaseClient.storage
      .from('documents')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      throw new Error('Failed to upload document')
    }

    const { data: { publicUrl } } = supabaseClient.storage
      .from('documents')
      .getPublicUrl(filePath)

    // Simulate OCR processing (replace with actual OCR service)
    // For a real implementation, you would integrate with services like:
    // - Google Vision API
    // - Azure Computer Vision
    // - AWS Textract
    // - Tesseract.js
    
    const extractedData = await simulateOCR(base64String, documentType)

    console.log('OCR processing completed:', extractedData)

    return new Response(
      JSON.stringify({
        success: true,
        documentUrl: publicUrl,
        extractedData,
        message: 'Document processed successfully'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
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