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
1. Write in a natural, human tone - avoid corporate buzzwords, jargon, and AI-sounding phrases
2. Focus on concrete experience and technical skills that overlap with the job requirements
3. Highlight the specific tech stack mentioned in the job description that matches the candidate's experience
4. Emphasize how the candidate's skills and experience can contribute real value to the company's mission
5. Be specific about achievements and experience rather than using vague descriptors
6. Keep it straightforward and honest - no exaggeration or fluff
7. Maintain the original structure but optimize the content to show clear alignment with the role
8. Use simple, direct language that a person would naturally use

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
1. Write in a genuine, conversational tone - avoid AI buzzwords, corporate clichés, and overly formal language
2. NO phrases like: "leverage", "synergy", "excited to bring", "dynamic environment", "passionate about", "hit the ground running", etc.
3. Focus on specific, overlapping skills and experience between the candidate and job requirements
4. Mention relevant tech stack and tools where there's a clear match
5. Explain concretely how the candidate's background can add value to what the company is doing
6. Be direct and honest about why this role is a good fit
7. Keep it simple and readable - write like a real person, not a robot
8. Stay concise (under 400 words) and get to the point quickly
9. Show understanding of the company's work and how the candidate's experience relates
10. IMPORTANT: Replace any placeholder like [Date] with today's date (${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })})
11. IMPORTANT: Replace any placeholder like [Hiring Manager's Name] or [Hiring Manager] with just "Hiring Manager"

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
