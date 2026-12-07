import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  RsvpSubmission,
  normalizeRsvpSubmission,
  validateRsvpInput,
} from './src/utils/invitationLogic';

interface PartyStateFile {
  rsvps: RsvpSubmission[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'party-state.json');

const SEED_RSVPS: RsvpSubmission[] = [];

function ensureStateFile(): PartyStateFile {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial: PartyStateFile = {
      rsvps: SEED_RSVPS,
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PartyStateFile>;
    return {
      rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : SEED_RSVPS,
    };
  } catch {
    const fallback: PartyStateFile = {
      rsvps: SEED_RSVPS,
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function writeStateFile(state: PartyStateFile): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.get('/api/party-state', (_req, res) => {
    const state = ensureStateFile();
    res.json(state);
  });

  app.post('/api/rsvps', (req, res) => {
    const body = req.body ?? {};
    const input = {
      fullName: typeof body.fullName === 'string' ? body.fullName : '',
      attendance: body.attendance === 'attending' || body.attendance === 'declining' ? body.attendance : '',
      comment: typeof body.comment === 'string' ? body.comment : '',
    } as const;

    const validation = validateRsvpInput(input);
    if (!validation.valid) {
      res.status(400).json({ error: 'Invalid RSVP input', errors: validation.errors });
      return;
    }

    const state = ensureStateFile();
    const submission = normalizeRsvpSubmission(input);
    const updatedRsvps = [submission, ...state.rsvps];
    const nextState: PartyStateFile = {
      rsvps: updatedRsvps,
    };
    writeStateFile(nextState);

    res.status(201).json({ rsvp: submission, rsvps: updatedRsvps });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
