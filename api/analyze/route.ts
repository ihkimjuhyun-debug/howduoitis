import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // [cite: 1]
});

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    const systemPrompt = `
      너는 영어 학습 데이터 분석 전문가야. 입력된 텍스트를 분석하여 다음의 JSON 구조로만 응답해.
      반드시 모든 예문과 분석은 '보편적인 일상 대화(Universal Daily Conversation)'를 기준으로 해. 개인적인 배경 정보는 배제해.

      구조:
      {
        "vocabulary": [{ "word": "단어", "meaning": "뜻", "usage": "예문" }],
        "idioms": [{ "phrase": "숙어/구동사", "meaning": "뜻", "usage": "예문" }],
        "writing": [{ "original": "원문", "corrected": "교정문", "score": 10, "feedback": "피드백" }],
        "spoken": [{ "expression": "구어표현", "situation": "상황설명" }]
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text }
      ],
      response_format: { type: "json_object" },
    });

    return NextResponse.json(JSON.parse(response.choices[0].message.content!));
  } catch (error) {
    return NextResponse.json({ error: "분석 중 오류가 발생했습니다." }, { status: 500 });
  }
}
