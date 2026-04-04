import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const agentId = process.env.AGENT_ID;
    const apiKey = process.env.ELEVENLABS_API_KEY;

    if (!agentId || !apiKey) {
      return NextResponse.json(
        { error: 'Missing ElevenLabs configuration in environment variables.' },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': apiKey,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to get signed URL from ElevenLabs:', errorText);
      return NextResponse.json(
        { error: 'Failed to authenticate agent with ElevenLabs' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    return NextResponse.json({ signedUrl: data.signed_url });
  } catch (error) {
    console.error('Error generating token:', error);
    return NextResponse.json(
      { error: 'Internal server error while generating ElevenLabs token.' },
      { status: 500 }
    );
  }
}
