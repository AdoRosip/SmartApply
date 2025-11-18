import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface TailorRequest {
  name: string;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  baseCV: string;
  baseCoverLetter?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: TailorRequest = await request.json();
    const { name, companyName, jobTitle, jobDescription, baseCV, baseCoverLetter } = body;

    // Validate required fields
    if (!name || !companyName || !jobTitle || !jobDescription || !baseCV) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Build the prompt for CV tailoring
    const cvPrompt = `You are an expert CV writer. Tailor the following CV for a specific job application.

Job Details:
- Company: ${companyName}
- Position: ${jobTitle}
- Job Description: ${jobDescription}

Original CV:
${baseCV}

Instructions:
1. Tailor the CV to highlight skills and experiences most relevant to this specific job
2. Use keywords from the job description naturally
3. Maintain the original structure but optimize content
4. Keep the same professional tone
5. Ensure all information remains truthful to the original CV

Return ONLY the tailored CV text, no additional commentary.`;

    // Build the prompt for Cover Letter tailoring (if provided)
    const coverLetterPrompt = baseCoverLetter
      ? `You are an expert cover letter writer. Tailor the following cover letter for a specific job application.

Job Details:
- Applicant Name: ${name}
- Company: ${companyName}
- Position: ${jobTitle}
- Job Description: ${jobDescription}

Original Cover Letter:
${baseCoverLetter}

Instructions:
1. Tailor the cover letter to this specific company and role
2. Reference specific aspects of the job description
3. Show enthusiasm for the company and role
4. Maintain professional tone
5. Keep it concise (under 400 words)

Return ONLY the tailored cover letter text, no additional commentary.`
      : null;

    // Call OpenAI API for CV
    const cvCompletion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a professional CV and cover letter writer with expertise in tailoring documents for job applications.',
        },
        {
          role: 'user',
          content: cvPrompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const tailoredCV = cvCompletion.choices[0]?.message?.content || baseCV;

    // Call OpenAI API for Cover Letter (if provided)
    let tailoredCoverLetter = '';
    if (coverLetterPrompt) {
      const coverLetterCompletion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a professional CV and cover letter writer with expertise in tailoring documents for job applications.',
          },
          {
            role: 'user',
            content: coverLetterPrompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 1500,
      });

      tailoredCoverLetter = coverLetterCompletion.choices[0]?.message?.content || baseCoverLetter || '';
    }

    // Generate filenames
    const sanitizedCompany = companyName.replace(/[^a-z0-9]/gi, '_');
    const sanitizedRole = jobTitle.replace(/[^a-z0-9]/gi, '_');
    const cvFilename = `${name.replace(/\s+/g, '_')}_CV_${sanitizedCompany}_${sanitizedRole}.docx`;
    const coverLetterFilename = `${name.replace(/\s+/g, '_')}_CoverLetter_${sanitizedCompany}_${sanitizedRole}.docx`;

    return NextResponse.json({
      cv: tailoredCV,
      coverLetter: tailoredCoverLetter,
      cvFilename,
      coverLetterFilename,
    });
  } catch (error) {
    console.error('Error tailoring documents:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to tailor documents' },
      { status: 500 }
    );
  }
}
