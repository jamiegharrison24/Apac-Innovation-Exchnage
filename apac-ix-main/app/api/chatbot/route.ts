// app/api/chatbot/route.ts
import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_API}/api/chatbot`;

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get('session_id');

    console.log('Proxying GET request to API with session_id:', sessionId);

    // Add error handling for missing session_id
    if (!sessionId) {
      return NextResponse.json(
        { error: 'session_id parameter is required' },
        { status: 400 },
      );
    }

    const response = await axios.get(API_URL, {
      params: { session_id: sessionId },
    });

    // Reutrn the response
    return NextResponse.json(response.data);
  } catch (error: unknown) {
    console.error('Error proxying GET request:', error);

    let errorMessage = 'Unknown error';
    let statusCode = 500;

    if (axios.isAxiosError(error)) {
      errorMessage = error.message;
      statusCode = error.response?.status ?? 500;
    }

    return NextResponse.json(
      {
        error: 'Failed to fetch chat history',
        details: errorMessage,
      },
      { status: statusCode },
    );
  }
}

interface ChatRequestBody {
  message: string;
  session_id: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    console.log('Proxying POST request to API with body:', body);

    // Validate required fields
    if (!body.session_id || !body.message) {
      return NextResponse.json(
        { error: 'session_id and message are required' },
        { status: 400 },
      );
    }

    // Make the API call
    const response = await axios.post(API_URL, {
      session_id: body.session_id,
      message: body.message,
    });

    // Return the response
    return NextResponse.json(response.data);
  } catch (error: unknown) {
    console.error('Error proxying POST request:', error);

    let errorMessage = 'Unknown error';
    let statusCode = 500;

    if (axios.isAxiosError(error)) {
      errorMessage = error.message;
      statusCode = error.response?.status ?? 500;
    }

    return NextResponse.json(
      {
        error: 'Failed to send message',
        details: errorMessage,
      },
      { status: statusCode },
    );
  }
}
