import React from 'react';
import { Box, Card, CardContent, Container, Grid2 as Grid } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CollectionsIcon from '@mui/icons-material/Collections';
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread';
import LanguageIcon from '@mui/icons-material/Language';
import styles from './FeaturesSection.module.css';

const FEATURES = [
	{
		icon: <AutoAwesomeIcon color="secondary" fontSize="large" />,
		title: 'Create in minutes',
		desc: 'Choose a theme, personalize the details, upload photos, and publish—without design or coding experience.',
	},
	{
		icon: <CollectionsIcon color="primary" fontSize="large" />,
		title: 'Bring your memories',
		desc: 'Add favorite photos and videos easily and keep every memory together in one beautiful gallery.',
	},
	{
		icon: <MarkEmailUnreadIcon color="warning" fontSize="large" />,
		title: 'Invite everyone',
		desc: 'Share the website, collect RSVPs, and keep family and friends updated in a few simple clicks.',
	},
	{
		icon: <LanguageIcon color="info" fontSize="large" />,
		title: 'Share one private link',
		desc: 'Publish a personalized URL that works beautifully on phones, tablets, and desktops.',
	},
];

export function FeaturesSection() {
	return (
		<Box id="features" className={styles.section}>
			<div className={styles.balloonField} aria-hidden="true">
				<span className={`${styles.balloon} ${styles.balloonPink}`} />
				<span className={`${styles.balloon} ${styles.balloonYellow}`} />
				<span className={`${styles.balloon} ${styles.balloonBlue}`} />
				<span className={`${styles.balloon} ${styles.balloonPurple}`} />
				<span className={`${styles.balloon} ${styles.balloonMint}`} />
			</div>
			<Container maxWidth="lg">
				<Box className={styles.header}>
					<span className={styles.badge}>
						<AutoAwesomeIcon fontSize="inherit" color="secondary" /> FEATURES
					</span>
					<h2 className={styles.heading}>
						Everything for an{' '}
						<span className={styles.headingAccent}>unforgettable celebration</span>
					</h2>
					<p className={styles.subtitle}>
						One simple place to create, personalize, manage, and share their special day.
					</p>
				</Box>

				<Grid container spacing={3}>
					{FEATURES.map((item) => (
						<Grid key={item.title} size={{ xs: 12, sm: 6, md: 3 }}>
							<Card className={styles.card}>
								<CardContent className={styles.cardContent}>
									<Box className={styles.illustration}>{item.icon}</Box>
									<h3 className={styles.cardTitle}>{item.title}</h3>
									<p className={styles.cardDesc}>{item.desc}</p>
								</CardContent>
							</Card>
						</Grid>
					))}
				</Grid>
			</Container>
		</Box>
	);
}
