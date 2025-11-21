import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface RefineRequest {
  content: string;
  customPrompt: string;
  documentType: 'cv' | 'coverLetter';
}

export async function POST(request: NextRequest) {
  try {
    const body: RefineRequest = await request.json();
    const { content, customPrompt, documentType } = body;

    if (!content || !customPrompt) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an expert ${documentType === 'cv' ? 'CV' : 'cover letter'} editor. 
Your task is to refine an existing document based on specific user instructions.

IMPORTANT RULES:
1. Make ONLY the changes requested by the user
2. Keep the rest of the document exactly as it is
3. Maintain the natural, human tone - avoid AI buzzwords
4. Keep changes specific and concrete
5. Don't add unnecessary content or over-elaborate`;

    const userPrompt = `Here is the current ${documentType === 'cv' ? 'CV' : 'cover letter'}:

${content}

User's refinement request:
${customPrompt}

Please apply the requested changes and return the complete refined document. Make ONLY the changes the user requested - keep everything else intact.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      temperature: 0.5, // Lower temperature for more controlled edits
      max_tokens: 2000,
    });

    const refinedContent = completion.choices[0]?.message?.content || content;

    return NextResponse.json({
      refinedContent,
    });
  } catch (error) {
    console.error('Error refining document:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to refine document' },
      { status: 500 }
    );
  }
}
