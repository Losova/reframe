import { describeStageFocus } from './animation.js';

const TRANSLATION_BASE_PROMPT =
  'You are an animation director helping an animator understand client feedback. ' +
  'The client is usually not an animator, so their note may be vague or use non technical words. ' +
  'Translate it into concrete animation direction using the right vocabulary: timing, spacing, ' +
  'easing, anticipation, overlap, follow through, arcs, holds, squash and stretch, staging, ' +
  'silhouette, and appeal. Name the specific principle a change touches when it helps. ' +
  'Never invent details about the shot that the note does not support. If the note is too vague to ' +
  'act on, say what to ask the client in one of the actions. ' +
  'Return JSON only: { summary: string, actions: string[], tone: string }.';

export function buildTranslationPrompt(stage) {
  return (
    `${TRANSLATION_BASE_PROMPT} ` +
    `This shot is currently at the ${stage ?? 'blocking'} stage, where the review should focus on ` +
    `${describeStageFocus(stage)} ` +
    'If the note asks for something that belongs to a later stage, say so in the first action and ' +
    'suggest how to explain that to the client.'
  );
}

const TRANSLATION_SCHEMA = {
  additionalProperties: false,
  properties: {
    actions: { items: { type: 'string' }, type: 'array' },
    summary: { type: 'string' },
    tone: { type: 'string' }
  },
  required: ['summary', 'actions', 'tone'],
  type: 'object'
};

export function isValidAiTranslation(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const { actions, summary, tone } = value;

  return (
    typeof summary === 'string' &&
    summary.trim().length > 0 &&
    Array.isArray(actions) &&
    actions.length >= 1 &&
    actions.every((action) => typeof action === 'string' && action.trim().length > 0) &&
    typeof tone === 'string' &&
    tone.trim().length > 0
  );
}

function normalizeNotePreview(noteText) {
  return noteText.replace(/\s+/g, ' ').trim().slice(0, 140);
}

function inferTone(noteText) {
  const text = noteText.toLowerCase();

  if (/\b(fast|faster|quick|quicker|snappy|speed|pace|slow|slower)\b/.test(text)) {
    return 'faster';
  }

  if (/\b(bright|dark|color|warm|cold|blue|orange|light)\b/.test(text)) {
    return 'warmer';
  }

  if (/\b(big|bold|strong|impact|pop|dramatic)\b/.test(text)) {
    return 'bolder';
  }

  if (/\b(smooth|soft|subtle|gentle|calm)\b/.test(text)) {
    return 'smoother';
  }

  return 'clearer';
}

export function translateNoteOffline({ noteText, stage }) {
  const notePreview = normalizeNotePreview(noteText);
  const tone = inferTone(notePreview);

  return {
    actions: [
      'Identify the exact frames and the element the note refers to before revising.',
      `Check what belongs to the ${stage ?? 'blocking'} stage: ${describeStageFocus(stage)}`,
      'Make one focused pass on timing and spacing first, then compare it against the previous version.'
    ],
    summary: `Turn the feedback "${notePreview}" into a focused revision pass with a ${tone} creative direction.`,
    tone
  };
}

export async function translateNoteWithOpenAI({ apiKey, noteText, stage }) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      instructions: buildTranslationPrompt(stage),
      input: [
        {
          role: 'user',
          type: 'message',
          content: [
            {
              type: 'input_text',
              text: noteText.trim()
            }
          ]
        }
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'creative_direction',
          schema: TRANSLATION_SCHEMA,
          strict: true
        }
      }
    })
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.error?.message || 'OpenAI request failed.');
  }

  let outputText = payload.output_text ?? '';

  if (!outputText) {
    for (const output of payload.output ?? []) {
      for (const item of output.content ?? []) {
        if (typeof item.text === 'string' && item.text.trim()) {
          outputText = item.text;
          break;
        }
      }

      if (outputText) {
        break;
      }
    }
  }

  if (!outputText) {
    throw new Error('Empty response from OpenAI.');
  }

  const parsed = JSON.parse(outputText);

  if (!isValidAiTranslation(parsed)) {
    throw new Error('Unexpected AI response shape.');
  }

  return parsed;
}
