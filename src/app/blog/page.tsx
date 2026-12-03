import React from 'react';
import Link from 'next/link';
import { Box, Container, Typography, Grid2 as Grid, Card, CardContent, Chip, Button, Stack } from '@mui/material';
import { ShowcaseNavbar } from '@/components/marketing/ShowcaseNavbar';
import { MarketingBreadcrumb } from '@/components/marketing/MarketingBreadcrumb';

const BLOG_POSTS = [
	{
		slug: 'panda-birthday-party-ideas',
		tag: 'Panda Theme',
		title: '10 Adorable Panda Birthday Party Ideas for Kids',
		excerpt: 'From bamboo-inspired decor to interactive digital wish walls and trivia games, plan an unforgettable panda celebration.',
		date: 'Nov 28, 2026',
		color: '#2e7d32',
	},
	{
		slug: 'royal-princess-celebration-guide',
		tag: 'Princess Theme',
		title: 'How to Host a Magical Royal Princess Birthday',
		excerpt: 'Create a fairytale entrance, royal e-cards, and enchanted gift registries that delight every guest.',
		date: 'Nov 25, 2026',
		color: '#d81b60',
	},
	{
		slug: 'digital-rsvp-and-ecards',
		tag: 'Planning Tips',
		title: 'Why Digital Invitations & Live Photo Walls Save Hours',
		excerpt: 'Track RSVPs in real time, send personalized WhatsApp & Gmail e-cards, and collect guest photos in Google Drive.',
		date: 'Nov 20, 2026',
		color: '#4f46e5',
	},
];

export default function BlogPage() {
	return (
		<Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc' }}>
			<ShowcaseNavbar />
			<MarketingBreadcrumb
				items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]}
				backHref="/"
				backLabel="Back to Home"
			/>
			<Box sx={{ py: 6 }}>
				<Container maxWidth="lg">
					<Stack direction="row" justifyContent="space-between" alignItems="center" mb={5}>
						<Box>
							<Chip
								label="BIRTHDAYSHOWCASE BLOG"
								size="small"
								sx={{ bgcolor: '#4f46e5', color: '#fff', fontWeight: 800, mb: 1 }}
							/>
							<Typography variant="h3" fontWeight={800} color="#0f172a">
								Celebration Guides &amp; Ideas
							</Typography>
						</Box>
					</Stack>

					<Grid container spacing={3}>
						{BLOG_POSTS.map((post) => (
							<Grid key={post.slug} size={{ xs: 12, md: 4 }}>
								<Card
									sx={{
										height: '100%',
										borderRadius: 3.5,
										display: 'flex',
										flexDirection: 'column',
									}}
								>
									<CardContent sx={{ p: 3, flexGrow: 1 }}>
										<Stack
											direction="row"
											justifyContent="space-between"
											alignItems="center"
											mb={2}
										>
											<Chip
												size="small"
												label={post.tag}
												sx={{
													bgcolor: `${post.color}15`,
													color: post.color,
													fontWeight: 700,
												}}
											/>
											<Typography variant="caption" color="text.secondary">
												{post.date}
											</Typography>
										</Stack>
										<Typography variant="h6" fontWeight={800} gutterBottom>
											{post.title}
										</Typography>
										<Typography
											variant="body2"
											color="text.secondary"
											sx={{ lineHeight: 1.7 }}
										>
											{post.excerpt}
										</Typography>
									</CardContent>
								</Card>
							</Grid>
						))}
					</Grid>
				</Container>
			</Box>
		</Box>
	);
}
