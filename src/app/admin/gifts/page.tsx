'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  TextField,
  Button,
  Stack,
  Grid2 as Grid,
  Alert,
  Chip,
  IconButton,
  Avatar,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import { WebsiteModuleShell, WebsiteItem } from '@/components/admin/WebsiteModuleShell';
import { DataTableControls, TableSearchExportBar } from '@/components/admin/DataTableControls';

interface GiftItem {
  id: string;
  name: string;
  price: string;
  category?: string;
  imageUrl?: string;
  description?: string;
  url: string;
  reserved?: boolean;
  reservedBy?: string;
  reservedEmail?: string;
  reservedAt?: string;
}

function GiftRegistryManager({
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
  const existing = (website.draftContent?.gifts as GiftItem[]) || [];
  const [gifts, setGifts] = useState<GiftItem[]>(existing);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Toys & Games');
  const [imageUrl, setImageUrl] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const updated = [
      ...gifts,
      {
        id: String(Date.now()),
        name: name.trim(),
        price: price.trim(),
        category: category.trim(),
        imageUrl: imageUrl.trim(),
        description: description.trim(),
        url: url.trim(),
        reserved: false,
      },
    ];
    setGifts(updated);
    setName('');
    setPrice('');
    setImageUrl('');
    setUrl('');
    setDescription('');
    await saveDraftPatch({ gifts: updated });
  };

  const handleDelete = async (id: string) => {
    const updated = gifts.filter((g) => g.id !== id);
    setGifts(updated);
    await saveDraftPatch({ gifts: updated });
  };

  const reservedCount = gifts.filter((g) => g.reserved).length;

  return (
    <Stack spacing={3}>
      {savedMsg && <Alert severity="success">{savedMsg}</Alert>}

      {/* Overview Stats */}
      <Grid container spacing={3}>
        {[
          { label: 'Total Products', value: gifts.length, icon: <CardGiftcardIcon />, color: 'primary.main' },
          { label: 'Available Gifts', value: gifts.length - reservedCount, icon: <CheckCircleIcon />, color: 'success.main' },
          { label: 'Gifts Reserved', value: reservedCount, icon: <BookmarkIcon />, color: 'secondary.main' },
        ].map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, sm: 4 }}>
            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      {stat.label}
                    </Typography>
                    <Typography variant="h4" fontWeight={800} mt={0.5}>
                      {stat.value}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: stat.color, width: 44, height: 44 }}>
                    {stat.icon}
                  </Avatar>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Add Gift Form */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" spacing={1} alignItems="center" mb={2}>
            <CardGiftcardIcon color="primary" />
            <Typography variant="h6" fontWeight={700}>
              Add Gift Product
            </Typography>
          </Stack>
          <form onSubmit={handleAdd}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 5 }}>
                <TextField
                  label="Product Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField
                  label="Price (e.g. ₹999)"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Product Image URL"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Purchase URL (Amazon / Flipkart / Store)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Short Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  fullWidth
                />
              </Grid>
            </Grid>
            <Button
              type="submit"
              variant="contained"
              startIcon={<AddIcon />}
              disabled={saving}
              sx={{ mt: 2.5 }}
            >
              {saving ? 'Saving...' : 'Add Gift to Registry'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Gift Registry Items */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Gift Registry Items ({gifts.length})
          </Typography>
          {gifts.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No gift items added yet. Add a product above to get started.
            </Typography>
          ) : (
            <Grid container spacing={3}>
              {gifts.map((g) => (
          <Grid key={g.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              {g.imageUrl && (
                <CardMedia
                  component="img"
                  height="160"
                  image={g.imageUrl}
                  alt={g.name}
                />
              )}
              <CardContent sx={{ flexGrow: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
                  <Typography variant="h6" fontWeight={700}>
                    {g.name}
                  </Typography>
                  {g.price && <Chip size="small" label={g.price} color="primary" />}
                </Stack>
                {g.reserved && (
                  <Chip
                    size="small"
                    color="success"
                    label={`Reserved by ${g.reservedBy || 'Guest'}`}
                    sx={{ mb: 1, mr: 1 }}
                  />
                )}
                {g.category && (
                  <Chip size="small" label={g.category} variant="outlined" sx={{ mb: 1 }} />
                )}
                {g.description && (
                  <Typography variant="body2" color="text.secondary">
                    {g.description}
                  </Typography>
                )}
              </CardContent>
              <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                {g.url ? (
                  <Button
                    href={g.url}
                    target="_blank"
                    size="small"
                    endIcon={<OpenInNewIcon />}
                  >
                    View Product
                  </Button>
                ) : (
                  <span />
                )}
                <IconButton
                  color="error"
                  size="small"
                  onClick={() => handleDelete(g.id)}
                  title="Delete Gift"
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
          )}
        </CardContent>
      </Card>

      {/* Gift Reservations Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Gift Reservations ({gifts.filter((g) => g.reserved).length})
          </Typography>
          {gifts.filter((g) => g.reserved).length === 0 ? (
            <Typography variant="body2" color="text.secondary" py={2}>
              No gifts have been reserved by guests yet.
            </Typography>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Guest Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Gift Selected</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Reserved Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {gifts
                  .filter((g) => g.reserved)
                  .map((g) => (
                    <TableRow key={g.id}>
                      <TableCell sx={{ fontWeight: 600 }}>{g.reservedBy || 'Guest'}</TableCell>
                      <TableCell>{g.reservedEmail || '—'}</TableCell>
                      <TableCell>{g.name}</TableCell>
                      <TableCell>{g.price || '—'}</TableCell>
                      <TableCell>
                        {g.reservedAt ? new Date(g.reservedAt).toLocaleDateString() : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}

export default function GiftRegistryPage() {
  return (
    <WebsiteModuleShell
      title="Gift Registry"
      subtitle="Manage curated birthday gifts and track guest reservations."
    >
      {(ctx) => <GiftRegistryManager {...ctx} />}
    </WebsiteModuleShell>
  );
}
