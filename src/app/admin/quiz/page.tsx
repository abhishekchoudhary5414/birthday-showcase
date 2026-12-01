'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  Grid2 as Grid,
  Radio,
  FormControlLabel,
  Chip,
  IconButton,
  Box,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Skeleton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PrintIcon from '@mui/icons-material/Print';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';
import { DataTableControls, TableSearchExportBar } from '@/components/admin/DataTableControls';

interface QuizQuestionItem {
  q: string;
  options: string[];
  answer: number;
  explanation?: string;
}

interface QuizAttemptRow {
  id: string;
  guestName: string;
  email: string | null;
  phone: string | null;
  score: number;
  totalQuestions: number;
  createdAt: string;
}

function QuizManager({
  website,
  saveDraftPatch,
  saving,
  savedMsg,
}: {
  website: WebsiteItem;
  saveDraftPatch: (patch: Record<string, unknown>) => Promise<void>;
  saving: boolean;
  savedMsg: string;
}) {
  const isBarbie = /barbie|princess/i.test(website.theme.slug);
  const themeAccent = isBarbie ? '#d81b60' : '#2e7d32';
  const themeSoftBorder = isBarbie ? 'rgba(216,27,96,0.2)' : 'rgba(46,125,50,0.2)';
  const existing = (website.draftContent?.quizQuestions as QuizQuestionItem[]) || [];
  const [tab, setTab] = useState(0);
  const [loadingAttempts, setLoadingAttempts] = useState(true);
  const [attempts, setAttempts] = useState<QuizAttemptRow[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const filteredAttempts = attempts.filter((a) => {
    const q = search.toLowerCase();
    return (
      !q ||
      a.guestName.toLowerCase().includes(q) ||
      (a.phone || '').toLowerCase().includes(q) ||
      (a.email || '').toLowerCase().includes(q)
    );
  });
  const [questions, setQuestions] = useState<QuizQuestionItem[]>(existing);

  useEffect(() => {
    setLoadingAttempts(true);
    fetch(`/api/quiz/submit?websiteId=${website.id}`)
      .then((r) => r.json())
      .then((data) => setAttempts(data.attempts || []))
      .catch(() => setAttempts([]))
      .finally(() => setLoadingAttempts(false));
  }, [website.id, tab]);
  const [q, setQ] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [explanation, setExplanation] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim() || !optA.trim() || !optB.trim()) return;
    const options = [optA.trim(), optB.trim(), optC.trim() || 'Option C', optD.trim() || 'Option D'];
    const updated = [
      ...questions,
      { q: q.trim(), options, answer: correctIdx, explanation: explanation.trim() },
    ];
    setQuestions(updated);
    setQ('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectIdx(0);
    setExplanation('');
    await saveDraftPatch({ quizQuestions: updated });
  };

  const handleDelete = async (idx: number) => {
    const updated = questions.filter((_, i) => i !== idx);
    setQuestions(updated);
    await saveDraftPatch({ quizQuestions: updated });
  };

  return (
    <Stack spacing={3}>
      {/* Stats Cards */}
      <Grid container spacing={2.5}>
        {[
          { label: 'Total Questions', value: questions.length, color: themeAccent },
          { label: 'Guest Submissions', value: attempts.length, color: '#0288d1' },
          {
            label: 'Top Score',
            value: attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : 0,
            color: '#2e7d32',
          },
        ].map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, sm: 4 }}>
            <Card sx={{ borderRadius: 3, border: `1px solid ${themeSoftBorder}` }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  {stat.label}
                </Typography>
                <Typography variant="h4" fontWeight={800} mt={0.5} sx={{ color: stat.color }}>
                  {loadingAttempts && stat.label !== 'Total Questions' ? (
                    <Skeleton width={48} height={40} animation="wave" />
                  ) : (
                    stat.value
                  )}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Tabs value={tab} onChange={(_, v) => setTab(v)}>
        <Tab label={`1. Quiz Questions Manager (${questions.length})`} />
        <Tab label={`2. Guest Submissions & Scores (${attempts.length})`} />
      </Tabs>

      {tab === 1 ? (
        <Card>
          <CardContent>
            <Stack direction="row" justifyContent="flex-end" mb={1.5}>
              <Button
                variant="contained"
                size="small"
                startIcon={<PrintIcon />}
                disabled={filteredAttempts.length === 0}
                onClick={() => {
                  const win = window.open('', '_blank', 'width=900,height=1100');
                  if (!win) return;
                  const accent = isBarbie ? '#d81b60' : '#2e7d32';
                  const borderCol = isBarbie ? '#d6b36a' : '#8fb382';
                  const bgCol = isBarbie ? '#fff5f8' : '#f3f8f2';
                  const badge = isBarbie ? '👑' : '🐼';
                  const chunks: QuizAttemptRow[][] = [];
                  for (let i = 0; i < filteredAttempts.length; i += 6) {
                    chunks.push(filteredAttempts.slice(i, i + 6));
                  }
                  const pagesHtml = chunks
                    .map(
                      (group) => `
                      <div class="a4-page">
                        <div class="page-header">${badge} ${website.title} — Quiz Results</div>
                        <div class="grid">
                          ${group
                            .map(
                              (a) => `
                              <div class="card">
                                ${isBarbie ? '<img class="theme-corner" src="/themes/barbie/princess-aurelia.jpg" alt="Princess" />' : '<div class="theme-corner-emoji">🐼</div>'}
                                <div class="card-top">
                                  <div class="avatar">${badge}</div>
                                  <div>
                                    <div class="name">${a.guestName}</div>
                                    <div class="meta">${a.email || a.phone || 'Quiz Participant'}</div>
                                  </div>
                                  <div class="score">${a.score} / ${a.totalQuestions}</div>
                                </div>
                                <div class="card-footer">
                                  <span>${isBarbie ? '✨ Royal Quiz Champion 🎀' : '🎋 Panda Quiz Champion 🌿'}</span>
                                  <span>${new Date(a.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            `
                            )
                            .join('')}
                        </div>
                      </div>
                    `
                    )
                    .join('');
                  win.document.write(`<!DOCTYPE html><html><head><title>${website.title} - Quiz Results (A4)</title><style>@page{size:A4;margin:12mm;}body{font-family:system-ui,-apple-system,sans-serif;margin:0;color:#1f2937;}.a4-page{page-break-after:always;padding:6mm 0;}.a4-page:last-child{page-break-after:auto;}.page-header{text-align:center;font-weight:800;font-size:16px;color:${accent};margin-bottom:14px;}.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;}.card{position:relative;overflow:hidden;background:${bgCol};border:2px solid ${borderCol};border-radius:16px;padding:16px;min-height:76mm;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;}.theme-corner{position:absolute;bottom:42px;right:14px;width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid ${borderCol};opacity:0.9;}.theme-corner-emoji{position:absolute;bottom:44px;right:16px;font-size:28px;opacity:0.35;}.card-top{display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(0,0,0,0.08);padding-bottom:10px;}.avatar{width:38px;height:38px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;border:1px solid ${borderCol};}.name{font-weight:800;font-size:15px;color:${accent};}.meta{font-size:11px;color:#6b7280;}.score{margin-left:auto;font-size:14px;font-weight:800;color:${accent};background:#fff;padding:4px 10px;border-radius:999px;border:1px solid ${borderCol};}.card-footer{display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:8px;border-top:1px dashed ${borderCol};font-size:11px;font-weight:700;color:${accent};}</style></head><body>${pagesHtml}</body></html>`);
                  win.document.close();
                  win.focus();
                  setTimeout(() => win.print(), 300);
                }}
                sx={{ bgcolor: themeAccent, borderRadius: 2, fontWeight: 700 }}
              >
                Print A4 (6/Page)
              </Button>
            </Stack>
            <TableSearchExportBar
              search={search}
              onSearchChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              exportFileName={`${website.slug}-quiz-scores`}
              exportHeaders={['Guest Name', 'Email', 'Phone', 'Score', 'Total', 'Date']}
              exportRows={filteredAttempts.map((a) => [
                a.guestName,
                a.email || '',
                a.phone || '',
                a.score,
                a.totalQuestions,
                new Date(a.createdAt).toLocaleDateString(),
              ])}
            />
            {filteredAttempts.length === 0 ? (
              <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
                No guest quiz submissions yet for this website.
              </Typography>
            ) : (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Guest Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Score</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(pageSize === -1
                    ? filteredAttempts
                    : filteredAttempts.slice((page - 1) * pageSize, page * pageSize)
                  ).map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>{a.guestName}</TableCell>
                      <TableCell>{a.email || '—'}</TableCell>
                      <TableCell>{a.phone || '—'}</TableCell>
                      <TableCell>
                        <Chip size="small" color="primary" label={`${a.score} / ${a.totalQuestions}`} />
                      </TableCell>
                      <TableCell>{new Date(a.createdAt).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {filteredAttempts.length > 0 && (
              <DataTableControls
                totalItems={filteredAttempts.length}
                page={page}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {savedMsg && <Alert severity="success">{savedMsg}</Alert>}

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>
            + Create &amp; Publish New Quiz Question
          </Typography>
          <form onSubmit={handleAdd}>
            <Stack spacing={2.5}>
              <TextField
                label="Question Text (e.g. What is the birthday star's favorite food?)"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                required
                fullWidth
              />

              <Box>
                <Stack direction="row" justifyContent="space-between" mb={1}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Answer Options (Select the radio circle next to the correct answer)
                  </Typography>
                  <Chip
                    size="small"
                    color="primary"
                    label={`Selected Correct: Option ${['A', 'B', 'C', 'D'][correctIdx]}`}
                  />
                </Stack>
                <Grid container spacing={2}>
                  {[
                    { label: 'Option A', val: optA, set: setOptA, idx: 0 },
                    { label: 'Option B', val: optB, set: setOptB, idx: 1 },
                    { label: 'Option C', val: optC, set: setOptC, idx: 2 },
                    { label: 'Option D', val: optD, set: setOptD, idx: 3 },
                  ].map((opt) => (
                    <Grid key={opt.idx} size={{ xs: 12, md: 6 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <TextField
                          label={opt.label}
                          value={opt.val}
                          onChange={(e) => opt.set(e.target.value)}
                          required={opt.idx < 2}
                          fullWidth
                          size="small"
                        />
                        <FormControlLabel
                          control={
                            <Radio
                              checked={correctIdx === opt.idx}
                              onChange={() => setCorrectIdx(opt.idx)}
                            />
                          }
                          label="Correct"
                        />
                      </Stack>
                    </Grid>
                  ))}
                </Grid>
              </Box>

              <TextField
                label="Fun Fact / Explanation (Displayed to guests after answering)"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                fullWidth
              />

              <Button
                type="submit"
                variant="contained"
                startIcon={<AddIcon />}
                disabled={saving}
                sx={{ alignSelf: 'flex-end' }}
              >
                {saving ? 'Saving...' : 'Add Question to Live Quiz'}
              </Button>
            </Stack>
          </form>
        </CardContent>
      </Card>

      <Typography variant="h6" fontWeight={700}>
        Active Questions in Database ({questions.length})
      </Typography>

      {questions.map((item, idx) => (
        <Card key={idx}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                  <Chip size="small" label={`Q${idx + 1}`} color="primary" />
                  <Typography fontWeight={700}>{item.q}</Typography>
                </Stack>
                <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                  {(item.options || []).map((opt, oIdx) => (
                    <Chip
                      key={oIdx}
                      size="small"
                      label={opt}
                      color={item.answer === oIdx ? (isBarbie ? 'secondary' : 'success') : 'default'}
                      variant={item.answer === oIdx ? 'filled' : 'outlined'}
                    />
                  ))}
                </Stack>
              </Box>
              <IconButton color="error" size="small" onClick={() => handleDelete(idx)}>
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Stack>
          </CardContent>
        </Card>
      ))}
        </>
      )}
    </Stack>
  );
}

export default function QuizPage() {
  return (
    <WebsiteModuleShell
      title="Birthday Quiz Management"
      subtitle="Create multiple-choice trivia questions with correct answers and fun facts."
    >
      {(ctx) => <QuizManager {...ctx} />}
    </WebsiteModuleShell>
  );
}
