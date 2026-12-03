
import { useEffect, useRef, useState, type FormEvent } from "react";
import "./App.css";
import Editor from './Editor';
import { createProjectId, deleteProject, readProjects, saveProject, type ProjectRecord } from './projects';
import AuthDialog from './AuthDialog';
import InstallPrompt from './InstallPrompt';
import { pixoraBackgroundStyle, pixoraIconUrl } from './appAssets';
import { createAiJob, createPhonePeCheckout, createPublicProjectLink, getAiBrandProfile, getAiCredits, getPublicProject, listCloudProjects, removeCloudProject, saveAiBrandProfile, saveCloudProject, supabase, trackProductEvent, type AuthUser } from './supabase';

const categories = [
  "All",
  "Social Media",
  "Presentation",
  "Video",
  "Logo",
  "Marketing",
  "Business",
  "Event",
  "Education",
];

const templates = [
  { title: "Instagram Post", type: "Social Media", size: "1080 × 1080", style: "pink", image: "photo-1611162617474-5b21e879e113", icon: "◎", headline: "Make today memorable", subtitle: "A little inspiration for your feed", background: "#fff1f6", accent: "#d64f89", textColor: "#70234b" },
  { title: "Instagram Story", type: "Social Media", size: "1080 × 1920", style: "green", image: "photo-1611262588024-d12430b98920", icon: "▯", headline: "Your next chapter", subtitle: "Share something worth remembering", background: "#eaf8f1", accent: "#319c70", textColor: "#164e40" },
  { title: "Facebook Post", type: "Social Media", size: "1200 × 630", style: "blue", image: "photo-1521737711867-e3b97375f902", icon: "f", headline: "Start a conversation", subtitle: "Share an update with your community", background: "#edf3ff", accent: "#3977df", textColor: "#203a68" },
  { title: "Facebook Story", type: "Social Media", size: "1080 × 1920", style: "blue", image: "photo-1511988617509-a57c8a288659", icon: "f", headline: "A moment worth sharing", subtitle: "Bring your story to life", background: "#edf3ff", accent: "#3977df", textColor: "#203a68" },
  { title: "Facebook Cover", type: "Social Media", size: "1640 × 924", style: "purple", image: "photo-1460925895917-afdab827c52f", icon: "f", headline: "Welcome to our page", subtitle: "Your community starts here", background: "#f1efff", accent: "#6554c0", textColor: "#342b68" },
  { title: "TikTok Video Cover", type: "Social Media", size: "1080 × 1920", style: "dark", image: "photo-1492619375914-88005aa9e8fb", icon: "♪", headline: "Watch this next", subtitle: "A new video is ready for you", background: "#242236", accent: "#64e8dc", textColor: "#ffffff" },
  { title: "TikTok Story", type: "Social Media", size: "1080 × 1920", style: "pink", image: "photo-1513364776144-60967b0f800f", icon: "♪", headline: "Made for this moment", subtitle: "Share your latest story", background: "#fff1f6", accent: "#e753a3", textColor: "#70234b" },
  { title: "YouTube Shorts Cover", type: "Social Media", size: "1080 × 1920", style: "orange", image: "photo-1611162616475-46b635cb6868", icon: "▶", headline: "The short version", subtitle: "A quick idea worth watching", background: "#fff0df", accent: "#e56e40", textColor: "#71331d" },
  { title: "LinkedIn Post", type: "Social Media", size: "1200 × 627", style: "blue", image: "photo-1450101499163-c8848c66ca85", icon: "in", headline: "Ideas that move work forward", subtitle: "Share your next professional insight", background: "#edf3ff", accent: "#2867b2", textColor: "#1d385b" },
  { title: "LinkedIn Banner", type: "Social Media", size: "1584 × 396", style: "blue", image: "photo-1497366754035-f200968a6e72", icon: "in", headline: "Build what comes next", subtitle: "Your professional story starts here", background: "#edf3ff", accent: "#2867b2", textColor: "#1d385b" },
  { title: "X Post", type: "Social Media", size: "1600 × 900", style: "dark", image: "photo-1500534623283-312aade485b7", icon: "X", headline: "Say it your way", subtitle: "Make your next post stand out", background: "#242236", accent: "#94a3b8", textColor: "#ffffff" },
  { title: "X Header", type: "Social Media", size: "1500 × 500", style: "dark", image: "photo-1553877522-43269d4ea984", icon: "X", headline: "A profile that feels like you", subtitle: "Set the tone for your timeline", background: "#242236", accent: "#94a3b8", textColor: "#ffffff" },
  { title: "Pinterest Pin", type: "Social Media", size: "1000 × 1500", style: "orange", image: "photo-1483985988355-763728e1935b", icon: "P", headline: "Save this idea", subtitle: "Inspiration to come back to", background: "#fff0df", accent: "#c54545", textColor: "#71331d" },
  { title: "Pinterest Idea Pin", type: "Social Media", size: "1080 × 1920", style: "pink", image: "photo-1500530855697-b586d89ba3ee", icon: "P", headline: "A little idea goes a long way", subtitle: "Show every step in your story", background: "#fff1f6", accent: "#bd4b55", textColor: "#70234b" },
  { title: "Snapchat Story", type: "Social Media", size: "1080 × 1920", style: "yellow", image: "photo-1530103862676-de8c9debad1d", icon: "◉", headline: "Today in a snap", subtitle: "Share the fun as it happens", background: "#fff8df", accent: "#d0ad00", textColor: "#624d1f" },
  { title: "WhatsApp Status", type: "Social Media", size: "1080 × 1920", style: "green", image: "photo-1519741497674-611481863552", icon: "◌", headline: "A quick update", subtitle: "Let your people know what's new", background: "#eaf8f1", accent: "#26966c", textColor: "#164e40" },
  { title: "WhatsApp Catalog", type: "Social Media", size: "1080 × 1080", style: "green", image: "photo-1523275335684-37898b6baf30", icon: "◌", headline: "Made for your everyday", subtitle: "Showcase something worth sharing", background: "#eaf8f1", accent: "#26966c", textColor: "#164e40" },
  { title: "Threads Post", type: "Social Media", size: "1080 × 1080", style: "purple", image: "photo-1513364776144-60967b0f800f", icon: "@", headline: "A thought worth sharing", subtitle: "Start a thoughtful conversation", background: "#f4efff", accent: "#8054dc", textColor: "#39275f" },
  { title: "Reddit Post", type: "Social Media", size: "1200 × 628", style: "orange", image: "photo-1552664730-d307ca884978", icon: "r", headline: "Let's talk about it", subtitle: "Bring your community into the conversation", background: "#fff0df", accent: "#e36a42", textColor: "#71331d" },
  { title: "YouTube Thumbnail", type: "Video", size: "1280 × 720", style: "orange", image: "photo-1611162616475-46b635cb6868", icon: "▶", headline: "You need to see this!", subtitle: "The complete guide starts here", background: "#fff0df", accent: "#e56e40", textColor: "#71331d" },
  { title: "YouTube Channel Banner", type: "Video", size: "2560 × 1440", style: "dark", image: "photo-1611162618071-b39a2ec055fb", icon: "▶", headline: "Create. Learn. Repeat.", subtitle: "New videos every week", background: "#242236", accent: "#f9e7a6", textColor: "#ffffff" },
  { title: "Business Presentation", type: "Presentation", size: "16:9", style: "blue", image: "photo-1454165804606-c3d57bc86b40", icon: "▤", headline: "Ideas into impact", subtitle: "A clear plan for what comes next", background: "#edf3ff", accent: "#527ee3", textColor: "#24385f" },
  { title: "Pitch Deck Cover", type: "Presentation", size: "16:9", style: "purple", image: "photo-1497366754035-f200968a6e72", icon: "↗", headline: "The future starts here", subtitle: "Company name · Investor presentation", background: "#f4efff", accent: "#8054dc", textColor: "#39275f" },
  { title: "Brand Logo", type: "Logo", size: "500 × 500", style: "dark", image: "photo-1626785774573-4b799315345d", icon: "✦", headline: "YOUR BRAND", subtitle: "Make it unforgettable", background: "#26243a", accent: "#f9e7a6", textColor: "#ffffff" },
  { title: "Startup Logo", type: "Logo", size: "500 × 500", style: "blue", image: "photo-1504270997636-07ddfbd48945", icon: "✧", headline: "NOVA", subtitle: "Ideas that move us forward", background: "#eaf1ff", accent: "#527ee3", textColor: "#24385f" },
  { title: "Marketing Poster", type: "Marketing", size: "A4 Portrait", style: "purple", image: "photo-1500530855697-b586d89ba3ee", icon: "✳", headline: "A brighter kind of bold", subtitle: "Discover the collection made for you", background: "#f4efff", accent: "#8054dc", textColor: "#39275f" },
  { title: "Product Launch Ad", type: "Marketing", size: "1080 × 1350", style: "orange", image: "photo-1611162616305-c69b3fa7fbe0", icon: "✦", headline: "Meet your new favorite", subtitle: "Available now · Explore the launch", background: "#fff4e8", accent: "#d97736", textColor: "#653a20" },
  { title: "Business Flyer", type: "Business", size: "A4 Portrait", style: "blue", image: "photo-1497366754035-f200968a6e72", icon: "▣", headline: "Good work starts here", subtitle: "Professional service, personal care", background: "#edf3ff", accent: "#527ee3", textColor: "#24385f" },
  { title: "Business Card", type: "Business", size: "3.5 × 2 in", style: "dark", image: "photo-1504270997636-07ddfbd48945", icon: "▤", headline: "ALEX MORGAN", subtitle: "Creative Director · hello@example.com", background: "#242236", accent: "#f0bf72", textColor: "#ffffff" },
  { title: "Wedding Invitation", type: "Event", size: "5 × 7 in", style: "pink", image: "photo-1519741497674-611481863552", icon: "♡", headline: "Together with our families", subtitle: "Join us to celebrate love · June 20", background: "#fff7f2", accent: "#b76e79", textColor: "#684852" },
  { title: "Birthday Invitation", type: "Event", size: "1080 × 1350", style: "yellow", image: "photo-1530103862676-de8c9debad1d", icon: "✳", headline: "Let's celebrate!", subtitle: "You're invited · Saturday at 6 PM", background: "#fff8df", accent: "#c29331", textColor: "#624d1f" },
  { title: "Education Poster", type: "Education", size: "A4 Portrait", style: "green", image: "photo-1503676260728-1c00da094a0b", icon: "✎", headline: "Curiosity changes everything", subtitle: "Learn something new every day", background: "#eaf8f1", accent: "#319c70", textColor: "#164e40" },
  { title: "Event Announcement", type: "Event", size: "1080 × 1350", style: "orange", image: "photo-1511285560929-80b456fea0bc", icon: "✦", headline: "Save the date", subtitle: "An evening of ideas, music and people", background: "#fff0df", accent: "#dd8b3f", textColor: "#71331d" },
];

const examplesByType: Record<string, Array<{ name: string; image: string }>> = {
  "Social Media": [
    { name: "Fresh & bright", image: "photo-1611162617474-5b21e879e113" },
    { name: "Color pop", image: "photo-1611262588024-d12430b98920" },
    { name: "Editorial", image: "photo-1611162616305-c69b3fa7fbe0" },
    { name: "Minimal", image: "photo-1490750967868-88aa4486c946" },
    { name: "Lifestyle", image: "photo-1500530855697-b586d89ba3ee" },
    { name: "Bold story", image: "photo-1530103862676-de8c9debad1d" },
    { name: "Product focus", image: "photo-1523275335684-37898b6baf30" },
    { name: "Street style", image: "photo-1483985988355-763728e1935b" },
    { name: "Travel notes", image: "photo-1500534623283-312aade485b7" },
    { name: "Creator life", image: "photo-1492619375914-88005aa9e8fb" },
    { name: "Colorful moments", image: "photo-1513364776144-60967b0f800f" },
    { name: "Daily inspiration", image: "photo-1511988617509-a57c8a288659" },
  ],
  Video: [
    { name: "Creator spotlight", image: "photo-1611162616475-46b635cb6868" },
    { name: "Big reveal", image: "photo-1611162618071-b39a2ec055fb" },
    { name: "Travel vlog", image: "photo-1500530855697-b586d89ba3ee" },
    { name: "How-to guide", image: "photo-1454165804606-c3d57bc86b40" },
    { name: "New episode", image: "photo-1492619375914-88005aa9e8fb" },
    { name: "Weekend edit", image: "photo-1470225620780-dba8ba36b745" },
  ],
  Presentation: [
    { name: "Modern business", image: "photo-1454165804606-c3d57bc86b40" },
    { name: "Startup pitch", image: "photo-1497366754035-f200968a6e72" },
    { name: "Clean minimal", image: "photo-1497366216548-37526070297c" },
    { name: "Creative studio", image: "photo-1497366811353-6870744d04b2" },
    { name: "Strategy deck", image: "photo-1552664730-d307ca884978" },
    { name: "Project overview", image: "photo-1507679799987-c73779587ccf" },
    { name: "Team workshop", image: "photo-1521737711867-e3b97375f902" },
    { name: "Product roadmap", image: "photo-1460925895917-afdab827c52f" },
    { name: "Research report", image: "photo-1450101499163-c8848c66ca85" },
    { name: "Creative portfolio", image: "photo-1455390582262-044cdead277a" },
    { name: "Marketing plan", image: "photo-1556761175-b413da4baf72" },
    { name: "Annual review", image: "photo-1553877522-43269d4ea984" },
  ],
  Logo: [
    { name: "Studio identity", image: "photo-1626785774573-4b799315345d" },
    { name: "Modern mark", image: "photo-1504270997636-07ddfbd48945" },
    { name: "Creative brand", image: "photo-1634942536790-2537db5a8e3d" },
    { name: "Natural style", image: "photo-1490750967868-88aa4486c946" },
    { name: "Bold identity", image: "photo-1558655146-d09347e92766" },
    { name: "Simple & clean", image: "photo-1500534623283-312aade485b7" },
  ],
  Marketing: [
    { name: "Product launch", image: "photo-1611162616305-c69b3fa7fbe0" },
    { name: "Seasonal offer", image: "photo-1490481651871-ab68de25d43d" },
    { name: "Outdoor campaign", image: "photo-1500530855697-b586d89ba3ee" },
    { name: "Bright promotion", image: "photo-1542291026-7eec264c27ff" },
    { name: "New collection", image: "photo-1483985988355-763728e1935b" },
    { name: "Product story", image: "photo-1523275335684-37898b6baf30" },
  ],
  Business: [
    { name: "Team & culture", image: "photo-1497366754035-f200968a6e72" },
    { name: "Professional", image: "photo-1507679799987-c73779587ccf" },
    { name: "Service highlight", image: "photo-1497366216548-37526070297c" },
    { name: "Business growth", image: "photo-1552664730-d307ca884978" },
    { name: "Product showcase", image: "photo-1523275335684-37898b6baf30" },
    { name: "Workspace", image: "photo-1497366811353-6870744d04b2" },
  ],
  Event: [
    { name: "Wedding day", image: "photo-1519741497674-611481863552" },
    { name: "Garden party", image: "photo-1511285560929-80b456fea0bc" },
    { name: "Birthday party", image: "photo-1530103862676-de8c9debad1d" },
    { name: "Evening celebration", image: "photo-1511795409834-ef04bbd61622" },
    { name: "Save the date", image: "photo-1464366400600-7168b8af9bc3" },
    { name: "Special moment", image: "photo-1464366400600-7168b8af9bc3" },
  ],
  Education: [
    { name: "Learning together", image: "photo-1503676260728-1c00da094a0b" },
    { name: "Study guide", image: "photo-1434030216411-0b793f4b4173" },
    { name: "Classroom", image: "photo-1509062522246-3755977927d7" },
    { name: "Creative learning", image: "photo-1503454537195-1dcabb73ffb9" },
    { name: "School project", image: "photo-1427504494785-3a9ca7044f45" },
    { name: "New ideas", image: "photo-1509062522246-3755977927d7" },
  ],
};

const homeQuickLinks = [
  { icon: "▦", title: "Templates", color: "blue", category: "All", destination: "Templates" },
  { icon: "▤", title: "Presentations", color: "pink", category: "Presentation", destination: "Templates" },
  { icon: "◉", title: "Social media", color: "purple", category: "Social Media", destination: "Templates" },
  { icon: "▶", title: "Videos", color: "pink", category: "Video", destination: "Video Studio" },
  { icon: "▱", title: "Documents", color: "blue", category: "All", destination: "Presentation & Documents" },
  { icon: "✦", title: "AI Studio", color: "purple", category: "All", destination: "AI Studio" },
  { icon: "◉", title: "Photo editor", color: "blue", category: "All", destination: "AI Photo Editor" },
  { icon: "✎", title: "AI writing", color: "orange", category: "All", destination: "AI Writing Studio" },
  { icon: "◆", title: "Brand kit", color: "green", category: "All", destination: "Brand Kit" },
  { icon: "♫", title: "AI voices", color: "yellow", category: "All", destination: "Voices" },
  { icon: "♪", title: "Music & SFX", color: "purple", category: "All", destination: "Music & SFX" },
  { icon: "✦", title: "AI tools", color: "pink", category: "All", destination: "AI Tools" },
];

const searchFormats = [
  { title: "Instagram Post", type: "Social Media", size: "1080 × 1080", icon: "◎", keywords: "instagram social media post feed square", templateTitle: "Instagram Post" },
  { title: "Instagram Story", type: "Social Media", size: "1080 × 1920", icon: "▯", keywords: "instagram story vertical", templateTitle: "Instagram Story" },
  { title: "Instagram Reel", type: "Social Media", size: "1080 × 1920", icon: "▶", keywords: "instagram reel video vertical", templateTitle: "Instagram Story" },
  { title: "Instagram Carousel", type: "Social Media", size: "1080 × 1080", icon: "▧", keywords: "instagram carousel swipe post", templateTitle: "Instagram Post" },
  { title: "Instagram Ad", type: "Social Media", size: "1080 × 1350", icon: "✦", keywords: "instagram ad promotion", templateTitle: "Instagram Post" },
  { title: "Instagram Profile", type: "Social Media", size: "320 × 320", icon: "◉", keywords: "instagram profile picture avatar", templateTitle: "Instagram Post" },
  { title: "Reel Cover", type: "Social Media", size: "1080 × 1920", icon: "▣", keywords: "instagram reel cover thumbnail", templateTitle: "Instagram Story" },
  { title: "Instagram Highlight", type: "Social Media", size: "1080 × 1920", icon: "◌", keywords: "instagram highlight story cover", templateTitle: "Instagram Story" },
  { title: "Presentation (16:9)", type: "Presentation", size: "1920 × 1080", icon: "▤", keywords: "presentation slides widescreen", templateTitle: "Business Presentation" },
  { title: "Presentation (4:3)", type: "Presentation", size: "1024 × 768", icon: "▤", keywords: "presentation slides classic", templateTitle: "Business Presentation" },
  { title: "Pitch deck", type: "Presentation", size: "16:9", icon: "↗", keywords: "presentation pitch deck startup", templateTitle: "Pitch Deck Cover" },
  { title: "Presentation cover", type: "Presentation", size: "16:9", icon: "✦", keywords: "presentation cover title slide", templateTitle: "Business Presentation" },
  { title: "YouTube Thumbnail", type: "Video", size: "1280 × 720", icon: "▶", keywords: "youtube video thumbnail", templateTitle: "YouTube Thumbnail" },
  { title: "YouTube Banner", type: "Video", size: "2560 × 1440", icon: "▰", keywords: "youtube channel banner", templateTitle: "YouTube Channel Banner" },
  { title: "Logo", type: "Logo", size: "500 × 500", icon: "✦", keywords: "logo brand identity", templateTitle: "Brand Logo" },
  { title: "Facebook Post", type: "Social Media", size: "1200 × 630", icon: "f", keywords: "facebook meta social media post feed", templateTitle: "Facebook Post" },
  { title: "Facebook Story", type: "Social Media", size: "1080 × 1920", icon: "f", keywords: "facebook story vertical", templateTitle: "Facebook Story" },
  { title: "Facebook Cover", type: "Social Media", size: "1640 × 924", icon: "f", keywords: "facebook cover page banner", templateTitle: "Facebook Cover" },
  { title: "TikTok Video Cover", type: "Social Media", size: "1080 × 1920", icon: "♪", keywords: "tiktok video cover short vertical", templateTitle: "TikTok Video Cover" },
  { title: "TikTok Story", type: "Social Media", size: "1080 × 1920", icon: "♪", keywords: "tiktok story vertical", templateTitle: "TikTok Story" },
  { title: "YouTube Shorts Cover", type: "Social Media", size: "1080 × 1920", icon: "▶", keywords: "youtube shorts short video cover", templateTitle: "YouTube Shorts Cover" },
  { title: "LinkedIn Post", type: "Social Media", size: "1200 × 627", icon: "in", keywords: "linkedin professional career post", templateTitle: "LinkedIn Post" },
  { title: "LinkedIn Banner", type: "Social Media", size: "1584 × 396", icon: "in", keywords: "linkedin profile cover banner", templateTitle: "LinkedIn Banner" },
  { title: "X Post", type: "Social Media", size: "1600 × 900", icon: "X", keywords: "x twitter tweet social media post", templateTitle: "X Post" },
  { title: "X Header", type: "Social Media", size: "1500 × 500", icon: "X", keywords: "x twitter profile header banner", templateTitle: "X Header" },
  { title: "Pinterest Pin", type: "Social Media", size: "1000 × 1500", icon: "P", keywords: "pinterest pin board image", templateTitle: "Pinterest Pin" },
  { title: "Pinterest Idea Pin", type: "Social Media", size: "1080 × 1920", icon: "P", keywords: "pinterest idea pin story vertical", templateTitle: "Pinterest Idea Pin" },
  { title: "Snapchat Story", type: "Social Media", size: "1080 × 1920", icon: "◉", keywords: "snapchat story snap vertical", templateTitle: "Snapchat Story" },
  { title: "WhatsApp Status", type: "Social Media", size: "1080 × 1920", icon: "◌", keywords: "whatsapp status story vertical", templateTitle: "WhatsApp Status" },
  { title: "WhatsApp Catalog", type: "Social Media", size: "1080 × 1080", icon: "◌", keywords: "whatsapp business catalog product", templateTitle: "WhatsApp Catalog" },
  { title: "Threads Post", type: "Social Media", size: "1080 × 1080", icon: "@", keywords: "threads social media text post", templateTitle: "Threads Post" },
  { title: "Reddit Post", type: "Social Media", size: "1200 × 628", icon: "r", keywords: "reddit community post discussion", templateTitle: "Reddit Post" },
];

const menu = [
  ["⌂", "Home"],
  ["▦", "Templates"],
  ["✦", "AI Creations"],
  ["◉", "AI Tutor"],
  ["▥", "Media Library"],
  ["♟", "Characters"],
  ["♫", "Voices"],
  ["♪", "Music & SFX"],
  ["✦", "AI Tools"],
  ["◆", "Brand Kit"],
  ["👥", "Team Collaboration"],
  ["▱", "Projects"],
  ["◉", "Admin"],
  ["✦", "Premium Plans"]
];

const sparklePhoto = "photo-1513364776144-60967b0f800f";

const aiToolPhotos = [
  "photo-1552664730-d307ca884978",
  "photo-1500530855697-b586d89ba3ee",
  "photo-1516321318423-f06f85e504b3",
  "photo-1455390582262-044cdead277a",
  "photo-1556761175-b413da4baf72",
  "photo-1561070791-2526d30994b5",
  "photo-1497366754035-f200968a6e72",
  "photo-1542744173-8e7e53415bb0",
  "photo-1498050108023-c5249f4df085",
  "photo-1551288049-bebda4e38f71",
  "photo-1460925895917-afdab827c52f",
  "photo-1586281380349-632531db7ed4",
  "photo-1553877522-43269d4ea984",
  "photo-1497366216548-37526070297c",
  "photo-1559028012-481c04fa702d",
  "photo-1589254065878-42c9da997008",
  "photo-1478737270239-2f02b77fc618",
  "photo-1493225457124-a3eb161ffa5f",
  "photo-1516321165247-4aa89a48be28"
];

const voiceToolPhotos = [
  "photo-1478737270239-2f02b77fc618",
  "photo-1589903308904-1010c2294adc",
  "photo-1590602847861-f357a9332bbc",
  "photo-1493225457124-a3eb161ffa5f",
  "photo-1598488035139-bdbb2231ce04",
  "photo-1516280440614-37939bbacd81",
  "photo-1500530855697-b586d89ba3ee",
  "photo-1478737270239-2f02b77fc618",
  "photo-1505740420928-5e560c06d30e",
  "photo-1496293455970-f8581aae0e3b",
  "photo-1458560871784-56d23406c091",
  "photo-1524368535928-5b5e00ddc76b"
];

const musicToolPhotos = [
  "photo-1493225457124-a3eb161ffa5f",
  "photo-1511379938547-c1f69419868d",
  "photo-1524368535928-5b5e00ddc76b",
  "photo-1516280440614-37939bbacd81",
  "photo-1478737270239-2f02b77fc618",
  "photo-1496293455970-f8581aae0e3b",
  "photo-1458560871784-56d23406c091",
  "photo-1524368535928-5b5e00ddc76b",
  "photo-1507838153414-b4b713384a76",
  "photo-1516280440614-37939bbacd81",
  "photo-1598488035139-bdbb2231ce04",
  "photo-1589903308904-1010c2294adc"
];

function isSparkleIcon(icon: string): boolean {
  return icon === "✦" || icon === "✧" || icon === "✳";
}

function AppIcon({ icon, image = sparklePhoto, className = "" }: {
  icon: string;
  image?: string;
  className?: string;
}) {
  if (!isSparkleIcon(icon)) return icon;

  return (
    <img
      className={`photo-icon ${className}`}
      src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=256&h=256&q=82`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
    />
  );
}

function createTemplateDesign(
  template: typeof templates[number],
  example?: { imageDataUrl: string; name: string; variant: number }
) {
  if (example) {
    const align = example.variant % 2 === 0 ? "left" : "center";
    const x = align === "left" ? 64 : 400;
    return {
      items: [
        { id: 1, type: "image", x: 0, y: 0, width: 800, height: 500, src: example.imageDataUrl, color: "#ffffff", fontSize: 24 },
        { id: 2, type: "shape", shapeKind: "rectangle", x: 0, y: 280, width: 800, height: 220, color: "#171521", fontSize: 24, opacity: 0.68, fillType: "solid" },
        { id: 3, type: "text", x, y: 338, text: example.name.toUpperCase(), color: "#ffffff", fontSize: 14, bold: true, textAlign: align, letterSpacing: 2 },
        { id: 4, type: "text", x, y: 395, text: template.headline, color: "#ffffff", fontSize: 36, bold: true, textAlign: align },
        { id: 5, type: "text", x, y: 438, text: template.subtitle, color: "#ffffff", fontSize: 18, textAlign: align },
        { id: 6, type: "text", x, y: 475, text: "MAKE IT YOURS  →", color: "#ffffff", fontSize: 12, bold: true, textAlign: align, letterSpacing: 1 },
      ],
      background: "#171521",
      backgroundFillType: "solid",
      backgroundColor2: template.accent,
      backgroundColor3: template.textColor,
      backgroundUseThirdColor: false,
      backgroundDirection: "horizontal",
    };
  }

  const align = ["Business", "Presentation", "Video", "Marketing"].includes(template.type)
    ? "left"
    : "center";
  const x = align === "left" ? 82 : 400;
  const templateMark = isSparkleIcon(template.icon)
    ? {
      id: 2,
      type: "image",
      x: align === "left" ? x : x - 26,
      y: 169,
      width: 52,
      height: 52,
      src: `https://images.unsplash.com/${template.image}?auto=format&fit=crop&w=200&h=200&q=82`,
      color: template.accent,
      fontSize: 24,
    }
    : {
      id: 2,
      type: "text",
      x,
      y: 195,
      text: template.icon,
      color: template.accent,
      fontSize: 52,
      bold: true,
      textAlign: align,
    };

  return {
    items: [
      { id: 1, type: "text", x, y: 82, text: template.title.toUpperCase(), color: template.accent, fontSize: 15, bold: true, textAlign: align, letterSpacing: 2 },
      templateMark,
      { id: 3, type: "text", x, y: 270, text: template.headline, color: template.textColor, fontSize: 34, bold: true, textAlign: align },
      { id: 4, type: "text", x, y: 322, text: template.subtitle, color: template.accent, fontSize: 18, textAlign: align },
      { id: 5, type: "text", x, y: 420, text: "MAKE IT YOURS  →", color: template.textColor, fontSize: 14, bold: true, textAlign: align, letterSpacing: 1 },
    ],
    background: template.background,
    backgroundFillType: "solid",
    backgroundColor2: template.accent,
    backgroundColor3: template.textColor,
    backgroundUseThirdColor: false,
    backgroundDirection: "horizontal",
  };
}

function getProjectPreview(design: unknown): string | null {
  if (typeof design !== "object" || design === null || !("items" in design) || !Array.isArray(design.items)) {
    return null;
  }

  const image = design.items.find(item =>
    typeof item === "object" &&
    item !== null &&
    "type" in item &&
    item.type === "image" &&
    "src" in item &&
    typeof item.src === "string"
  );

  return image && typeof image === "object" && "src" in image && typeof image.src === "string"
    ? image.src
    : null;
}

function getActivePageFromHash(): string {
  const route = window.location.hash.replace(/^#\/?/, "");
  return route ? decodeURIComponent(route) : "Home";
}

function App() {
  const editorHistoryKey = 'smartshareEditorProjectId';
  const [projects, setProjects] = useState<ProjectRecord<unknown>[]>(() => readProjects());
  const [openProjectId, setOpenProjectId] = useState<string | null>(() => {
    const projectId = window.history.state?.smartshareEditorProjectId;
    if (typeof projectId === 'string') return projectId;
    const savedProjectId = window.sessionStorage.getItem(editorHistoryKey);
    return savedProjectId || null;
  });
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = window.localStorage.getItem('smartshare-theme');
    return savedTheme === 'dark' ? 'dark' : 'light';
  });
  const [selectedTemplate, setSelectedTemplate] = useState<typeof templates[number] | null>(null);
  const [active, setActive] = useState(getActivePageFromHash);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiMode, setAiMode] = useState("Text to Poster");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiCredits, setAiCredits] = useState(50);
  const [brandName, setBrandName] = useState('My Brand');
  const [brandPrimary, setBrandPrimary] = useState('#7555ed');
  const [brandSecondary, setBrandSecondary] = useState('#302b55');
  const [brandHeadingFont, setBrandHeadingFont] = useState('Outfit');
  const [brandBodyFont, setBrandBodyFont] = useState('DM Sans');
  const [repurposeBusy, setRepurposeBusy] = useState(false);
  const [photoTool, setPhotoTool] = useState("Background Remover");
  const [videoMode, setVideoMode] = useState("Text to Video");
  const [writingMode, setWritingMode] = useState("AI Advertisement Writer");
  const [writingOutput, setWritingOutput] = useState("");
  const [documentMode, setDocumentMode] = useState("Prompt to PPT");

  const [selectedVoiceTool, setSelectedVoiceTool] = useState("AI Voice Generator");
  const [selectedMusicTool, setSelectedMusicTool] = useState("AI Music Generator");

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(() => !supabase);
  const pendingEditorIntentRef = useRef<(() => void) | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [accountPassword, setAccountPassword] = useState('');
  const [accountPasswordConfirm, setAccountPasswordConfirm] = useState('');
  const [accountPasswordBusy, setAccountPasswordBusy] = useState(false);
  const [accountPasswordMessage, setAccountPasswordMessage] = useState('');
  const [accountPasswordError, setAccountPasswordError] = useState('');
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [cloudStatus, setCloudStatus] = useState(supabase ? 'Checking account…' : 'Local save only');
  const [cloudError, setCloudError] = useState('');
  const [shareBusyId, setShareBusyId] = useState<string | null>(null);
  const [sharedProject, setSharedProject] = useState<{ id: string; name: string; design: unknown } | null>(null);
  const userId = user?.id;
  const accountIdentifier = user?.email || user?.phone;
  const accountInitial = accountIdentifier?.charAt(0).toUpperCase() ?? 'U';

  useEffect(() => {
    if (!user || !pendingEditorIntentRef.current) return;
    const pendingIntent = pendingEditorIntentRef.current;
    pendingEditorIntentRef.current = null;
    pendingIntent();
  }, [user]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('smartshare-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !profileMenuRef.current?.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProfileMenuOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    const parts = window.location.pathname.split('/').filter(Boolean);
    const shareIndex = parts.indexOf('share');
    if (shareIndex === -1) return;

    const token = parts[shareIndex + 1];
    if (!token) return;

    void getPublicProject(token)
      .then(project => setSharedProject(project))
      .catch(error => {
        console.error('Could not load shared project.', error);
        setCloudError('This share link is invalid or has expired.');
      });
  }, []);

  useEffect(() => {
    const mainArea = document.querySelector('.main-area');
    if (mainArea) mainArea.scrollTo({ top: 0, behavior: 'smooth' });
  }, [active]);

  useEffect(() => {
    const onHashChange = () => {
      setActive(getActivePageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const syncEditorFromHistory = () => {
      const projectId = window.history.state?.[editorHistoryKey];
      if (typeof projectId === 'string') {
        window.sessionStorage.setItem(editorHistoryKey, projectId);
        setOpenProjectId(projectId);
      } else {
        window.sessionStorage.removeItem(editorHistoryKey);
        setOpenProjectId(null);
      }
    };

    window.addEventListener('popstate', syncEditorFromHistory);
    window.addEventListener('pageshow', syncEditorFromHistory);
    return () => {
      window.removeEventListener('popstate', syncEditorFromHistory);
      window.removeEventListener('pageshow', syncEditorFromHistory);
    };
  }, []);

  useEffect(() => {
    let reloadedForResume = false;

    const restoreFromAppSwitch = (event: PageTransitionEvent) => {
      if (!event.persisted || reloadedForResume) return;
      reloadedForResume = true;
      window.location.reload();
    };

    window.addEventListener('pageshow', restoreFromAppSwitch);
    return () => window.removeEventListener('pageshow', restoreFromAppSwitch);
  }, []);

  useEffect(() => {
    if (!supabase) {
      return;
    }
    const authClient = supabase;

    const recheckSession = () => {
      if (document.visibilityState !== 'visible') return;
      void authClient.auth.getSession()
        .then(({ data, error }) => {
          if (error) throw error;
          const sessionUser = data.session?.user ?? null;
          setUser(sessionUser);
          setProjects(readProjects(sessionUser?.id));
          setCloudStatus(sessionUser ? 'Syncing projects…' : 'Signed out');
          setAuthChecked(true);
          if (!sessionUser) setAuthDialogOpen(true);
        })
        .catch(error => {
          console.error('Could not recheck the signed-in session.', error);
          setCloudStatus('Local workspace ready');
        });
    };

    window.addEventListener('pageshow', recheckSession);
    document.addEventListener('visibilitychange', recheckSession);
    return () => {
      window.removeEventListener('pageshow', recheckSession);
      document.removeEventListener('visibilitychange', recheckSession);
    };
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    void getAiCredits(user.id)
      .then(credits => setAiCredits(credits.balance))
      .catch(error => console.error('Could not load AI credits.', error));
    void getAiBrandProfile(user.id)
      .then(profile => {
        if (!profile) return;
        setBrandName(profile.name);
        setBrandPrimary(profile.colors[0] ?? '#7555ed');
        setBrandSecondary(profile.colors[1] ?? '#302b55');
        setBrandHeadingFont(profile.headingFont);
        setBrandBodyFont(profile.bodyFont);
      })
      .catch(error => console.error('Could not load AI brand profile.', error));
  }, [user?.id, aiGenerating]);

  const navigate = (name: string) => {
    if (name !== 'Templates') setSelectedTemplate(null);
    setSearch('');
    const routeName =
      name === 'Team Collaboration' ? 'Team'
      : name === 'Premium Plans' ? 'Premium'
      : name === 'AI Photo Editor' ? 'AI Photo Editor'
      : name === 'AI Creations' ? 'AI Studio'
      : name === 'AI Tutor' ? 'AI Tutor'
      : name === 'Media Library' ? 'Assets'
      : name;
    setActive(routeName);
    window.history.pushState({}, '', `#/${routeName}`);
  };

  const openProject = (projectId: string) => {
    if (supabase && !user) {
      pendingEditorIntentRef.current = () => openProject(projectId);
      setAuthDialogOpen(true);
      return;
    }

    const currentState = window.history.state;
    window.history.pushState({
      ...(currentState && typeof currentState === 'object' ? currentState : {}),
      [editorHistoryKey]: projectId
    }, '', window.location.href);
    window.sessionStorage.setItem(editorHistoryKey, projectId);
    setOpenProjectId(projectId);
  };

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const authTimeout = window.setTimeout(() => {
      if (!active) return;
      setCloudStatus(current => current === 'Checking account…' ? 'Local workspace ready' : current);
    }, 8000);

    void supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (!active) return;
        window.clearTimeout(authTimeout);
        const sessionUser = data.session?.user ?? null;
        setUser(sessionUser);
        setProjects(readProjects(sessionUser?.id));
        setCloudStatus(sessionUser ? 'Syncing projects…' : 'Signed out');
        setAuthChecked(true);
        if (!sessionUser) setAuthDialogOpen(true);
      })
      .catch(error => {
        console.error('Could not restore the signed-in session.', error);
        if (active) {
          window.clearTimeout(authTimeout);
          setCloudStatus('Account unavailable');
        }
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user ?? null;
      window.clearTimeout(authTimeout);
      setUser(sessionUser);
      setProjects(readProjects(sessionUser?.id));
      setCloudStatus(sessionUser ? 'Syncing projects…' : 'Signed out');
      setCloudError('');
      setAuthChecked(true);
      if (!sessionUser) setAuthDialogOpen(true);
      else setAuthDialogOpen(false);
    });

    return () => {
      active = false;
      window.clearTimeout(authTimeout);
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!userId || !supabase) return;

    let active = true;
    const cloudTimeout = window.setTimeout(() => {
      if (active) {
        setProjects(readProjects(userId));
        setCloudStatus('Cloud sync timed out');
      }
    }, 12000);

    void listCloudProjects(userId)
      .then(async cloudProjects => {
        window.clearTimeout(cloudTimeout);
        const localProjects = readProjects<unknown>(userId);
        const cloudById = new Map(cloudProjects.map(project => [project.id, project]));

        for (const localProject of localProjects) {
          const cloudProject = cloudById.get(localProject.id);
          if (!cloudProject || Date.parse(localProject.updatedAt) > Date.parse(cloudProject.updatedAt)) {
            await saveCloudProject(userId, localProject);
            cloudById.set(localProject.id, localProject);
          }
        }

        for (const cloudProject of cloudProjects) {
          const localProject = localProjects.find(project => project.id === cloudProject.id);
          if (!localProject || Date.parse(cloudProject.updatedAt) >= Date.parse(localProject.updatedAt)) {
            saveProject(cloudProject, userId);
          }
        }

        if (active) {
          setProjects(readProjects(userId));
          setCloudStatus('Cloud synced');
        }
      })
      .catch(error => {
        console.error('Could not sync projects from cloud.', error);
        if (active) {
          window.clearTimeout(cloudTimeout);
          setProjects(readProjects(userId));
          setCloudError('Cloud sync failed. Your browser copy is still available.');
          setCloudStatus('Sync failed');
        }
      });

    return () => {
      active = false;
      window.clearTimeout(cloudTimeout);
    };
  }, [userId]);

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Could not sign out.', error);
      setCloudError('Sign out failed. Please try again.');
    }
  };

  const changeAccountPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAccountPasswordMessage('');
    setAccountPasswordError('');

    if (accountPassword !== accountPasswordConfirm) {
      setAccountPasswordError('Passwords do not match.');
      return;
    }
    if (!supabase) {
      setAccountPasswordError('Account management is unavailable because Supabase is not configured.');
      return;
    }

    setAccountPasswordBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: accountPassword });
      if (error) throw error;
      setAccountPassword('');
      setAccountPasswordConfirm('');
      setAccountPasswordMessage('Your password has been updated.');
    } catch (error) {
      console.error('Could not update the account password.', error);
      setAccountPasswordError(error instanceof Error ? error.message : 'Could not update your password. Please try again.');
    } finally {
      setAccountPasswordBusy(false);
    }
  };

  const repurposeForPlatforms = async () => {
    const prompt = aiPrompt.trim();
    if (!prompt) return;
    if (!user) {
      setAuthDialogOpen(true);
      return;
    }
    setRepurposeBusy(true);
    setAiError('');
    try {
      const platforms = [
        ['Instagram Post', '1080x1080'],
        ['Instagram Story', '1080x1920'],
        ['YouTube Thumbnail', '1280x720'],
        ['Facebook Cover', '1640x924'],
        ['LinkedIn Banner', '1584x396'],
      ];
      for (const [platform, size] of platforms) {
        const result = await createAiJob(
          `Repurpose - ${platform}`,
          'text',
          `Repurpose this content for ${platform} at ${size}. Keep the brand identity and produce a concise heading, body copy, and CTA:\n${prompt}`,
          { agent: true, platform, size, editableOutput: true }
        );
        const text = (result.output as { text?: string })?.text ?? prompt;
        createProject(`${platform}: ${prompt.slice(0, 48)}`, text);
      }
      setCloudStatus('5 platform versions created');
    } catch (error) {
      console.error('Platform repurpose failed.', error);
      setAiError(error instanceof Error ? error.message : 'Platform repurpose failed.');
      if (error instanceof Error && error.message.toLowerCase().includes('credits')) navigate('Premium');
    } finally {
      setRepurposeBusy(false);
    }
  };

  const generateAiCreation = async () => {
    const prompt = aiPrompt.trim();
    if (!prompt) return;

    setAiGenerating(true);
    setAiError('');
    try {
      if (!user) {
        setAuthDialogOpen(true);
        throw new Error('Sign in to use PIXORA AI generation.');
      }

      const mode = aiMode.toLowerCase();
      const kind = /video|reel|thumbnail/.test(mode)
        ? mode.includes('thumbnail') ? 'image' : 'video'
        : /poster|logo|banner|advertisement|invitation|social media|business card|image|photo/.test(mode)
          ? 'image'
          : 'text';
      const result = await createAiJob(aiMode, kind, prompt, {
        size: '1024x1024',
        editableOutput: true,
        mode: aiMode,
      });
      const output = result.output as { text?: string; images?: unknown[] };
      const generatedText = output.text?.trim() || prompt;
      const generatedImage = typeof output.images?.[0] === 'string' ? output.images[0] : null;
      const imageSrc = generatedImage
        ? generatedImage.startsWith('http') || generatedImage.startsWith('data:')
          ? generatedImage
          : `data:image/png;base64,${generatedImage}`
        : null;
      const design = {
        items: [
          ...(imageSrc ? [{
            id: 1, type: 'image', x: 0, y: 0, width: 800, height: 500,
            src: imageSrc, color: '#ffffff', fontSize: 24
          }] : []),
          {
            id: 2,
            type: 'text',
            x: 70,
            y: imageSrc ? 350 : 90,
            width: 660,
            height: imageSrc ? 90 : 320,
            text: generatedText.slice(0, 1200),
            color: imageSrc ? '#ffffff' : '#302b55',
            fontSize: imageSrc ? 30 : 22,
            bold: true,
            textAlign: 'center',
            fontFamily: 'Outfit',
            ...(imageSrc ? { textShadowEnabled: true, textShadowColor: '#171521', textShadowBlur: 8 } : {}),
          }
        ],
        background: '#f3efff',
        backgroundFillType: 'solid',
        backgroundColor2: '#8b5cf6',
        backgroundColor3: '#ec4899',
        backgroundUseThirdColor: false,
        backgroundDirection: 'horizontal',
      };
      createProject(`${aiMode}: ${prompt.slice(0, 60)}`, undefined, undefined, design);
    } catch (error) {
      console.error('AI generation failed.', error);
      setAiError(error instanceof Error ? error.message : 'AI generation failed.');
      if (error instanceof Error && error.message.toLowerCase().includes('credits')) navigate('Premium');
    } finally {
      setAiGenerating(false);
    }
  };

  const createProject = (
    name = 'Untitled design',
    starterTitle?: string,
    example?: { imageDataUrl: string; name: string; variant: number },
    customDesign?: unknown
  ) => {
    if (supabase && !user) {
      pendingEditorIntentRef.current = () => createProject(name, starterTitle, example, customDesign);
      setAuthDialogOpen(true);
      return;
    }

    const now = new Date().toISOString();
    const selectedTemplate = templates.find(template => template.title === starterTitle);
    const project: ProjectRecord<unknown> = {
      id: createProjectId(),
      name,
      createdAt: now,
      updatedAt: now,
      design: customDesign ?? (selectedTemplate ? createTemplateDesign(selectedTemplate, example) : {
        items: starterTitle ? [
          {
            id: 6,
            type: 'shape',
            shapeKind: 'rectangle',
            x: 0,
            y: 0,
            width: 800,
            height: 500,
            color: '#f3efff',
            fontSize: 10,
            fillType: 'gradient',
            gradientColor2: '#dcecff',
            gradientDirection: 'diagonal'
          },
          {
            id: 7,
            type: 'shape',
            shapeKind: 'circle',
            x: 610,
            y: -70,
            width: 280,
            height: 280,
            color: '#7555ed',
            fontSize: 10,
            opacity: 0.18
          },
          {
            id: 8,
            type: 'shape',
            shapeKind: 'rectangle',
            x: 80,
            y: 96,
            width: 640,
            height: 308,
            color: '#ffffff',
            fontSize: 10,
            opacity: 0.94,
            borderEnabled: true,
            borderColor: '#e8e1ff',
            borderWidth: 2,
            shadowEnabled: true,
            shadowColor: '#5f4aa0',
            shadowBlur: 24,
            shadowOffsetY: 10
          },
          {
            id: 1,
            type: 'text',
            x: 135,
            y: 150,
            text: starterTitle,
            color: '#302b55',
            fontSize: 38,
            bold: true,
            width: 530,
            textAlign: 'left',
            fontFamily: 'Outfit'
          },
          {
            id: 2,
            type: 'text',
            x: 135,
            y: 245,
            text: 'A professionally composed AI design with editable text and visual layers',
            color: '#7546dc',
            fontSize: 20,
            width: 530,
            textAlign: 'left',
            fontFamily: 'DM Sans'
          },
          {
            id: 3,
            type: 'shape',
            shapeKind: 'rectangle',
            x: 135,
            y: 315,
            width: 150,
            height: 38,
            color: '#7555ed',
            fontSize: 10,
            borderEnabled: false
          },
          {
            id: 4,
            type: 'text',
            x: 135,
            y: 319,
            text: 'GET STARTED',
            color: '#ffffff',
            fontSize: 14,
            bold: true,
            width: 150,
            textAlign: 'center',
            fontFamily: 'DM Sans'
          }
        ] : [],
        background: '#ffffff',
        backgroundFillType: 'solid',
        backgroundColor2: '#8b5cf6',
        backgroundColor3: '#ec4899',
        backgroundUseThirdColor: false,
        backgroundDirection: 'horizontal'
      })
    };

    try {
      saveProject(project, user?.id);
      setProjects(readProjects(user?.id));
      openProject(project.id);
    } catch (error) {
      console.error('Could not create project.', error);
      window.alert('Could not create this project. Please check available browser storage.');
    }
  };

  const chooseTemplate = (template: typeof templates[number]) => {
    setSelectedTemplate(template);
    navigate('Templates');
  };

  const createExampleProject = async (
    template: typeof templates[number],
    example: { name: string; image: string },
    variant: number
  ) => {
    const imageUrl = `https://images.unsplash.com/${example.image}?auto=format&fit=crop&w=800&h=500&q=82`;

    try {
      const response = await fetch(imageUrl, { mode: 'cors' });
      if (!response.ok) throw new Error(`Example image request failed with status ${response.status}.`);
      const blob = await response.blob();
      const imageDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('Could not read the selected example image.'));
        reader.onerror = () => reject(reader.error ?? new Error('Could not read the selected example image.'));
        reader.readAsDataURL(blob);
      });

      createProject(`${template.title} - ${example.name}`, template.title, {
        imageDataUrl,
        name: example.name,
        variant
      });
    } catch (error) {
      console.error('Could not create a design from the selected example.', error);
      window.alert('This example could not be loaded. Please choose another one or try again.');
    }
  };

  const closeEditor = (fromBrowserBack = false) => {
    if (!fromBrowserBack && window.history.state?.[editorHistoryKey] === openProjectId) {
      window.history.back();
    }
    window.sessionStorage.removeItem(editorHistoryKey);
    setOpenProjectId(null);
    setProjects(readProjects(user?.id));
  };

  const removeProject = async (id: string) => {
    if (!window.confirm('Delete this project? This cannot be undone.')) return;

    try {
      if (user) await removeCloudProject(user.id, id);
      deleteProject(id, user?.id);
      setProjects(readProjects(user?.id));
    } catch (error) {
      console.error('Could not delete project.', error);
      window.alert('Could not delete this project. Please try again.');
    }
  };

  const duplicateProject = (project: ProjectRecord<unknown>) => {
    const now = new Date().toISOString();
    const copy: ProjectRecord<unknown> = {
      ...project,
      id: createProjectId(),
      name: `${project.name} copy`,
      createdAt: now,
      updatedAt: now,
      design: JSON.parse(JSON.stringify(project.design)) as unknown
    };

    try {
      saveProject(copy, user?.id);
      setProjects(readProjects(user?.id));
      if (user) {
        void saveCloudProject(user.id, copy).catch(error => {
          console.error('Could not sync duplicated project.', error);
          setCloudError('The copy is saved here, but could not be synced to your account.');
        });
      }
    } catch (error) {
      console.error('Could not duplicate project.', error);
      window.alert('Could not duplicate this project. Please check available browser storage.');
    }
  };

  const shareProject = async (project: ProjectRecord<unknown>) => {
    if (!user) {
      setAuthDialogOpen(true);
      return;
    }

    setShareBusyId(project.id);
    try {
      const url = await createPublicProjectLink(user.id, project.id);
      await navigator.clipboard.writeText(url);
      await trackProductEvent(user.id, 'public_link_created', { projectId: project.id });
      setCloudStatus('Share link copied');
    } catch (error) {
      console.error('Could not create a public share link.', error);
      setCloudError('Could not create a share link. Please try again.');
    } finally {
      setShareBusyId(null);
    }
  };

  const startPaidPlan = async (plan: 'monthly' | 'premium_monthly' | 'yearly') => {
    if (!user) {
      setAuthDialogOpen(true);
      return;
    }

    try {
      setCloudStatus('Opening secure PhonePe checkout…');
      const checkoutUrl = await createPhonePeCheckout(plan);
      window.location.assign(checkoutUrl);
    } catch (error) {
      console.error('Could not start PhonePe checkout.', error);
      setCloudError(error instanceof Error
        ? error.message
        : 'Could not start checkout. Please try again.');
      setCloudStatus('Checkout unavailable');
    }
  };

  const sortedProjects = [...projects].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
  const filteredTemplates = templates.filter((item) => {
    const matchesCategory = category === "All" || item.type === category;
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  const normalizedSearch = search.trim().toLowerCase();
  const matchingSearchTemplates = normalizedSearch
    ? templates.filter(item => item.title.toLowerCase().includes(normalizedSearch) || item.type.toLowerCase().includes(normalizedSearch))
    : [];
  const searchFormatsForQuery = normalizedSearch
    ? searchFormats.filter(item => `${item.title} ${item.keywords}`.toLowerCase().includes(normalizedSearch))
    : [];
  const searchType = matchingSearchTemplates[0]?.type ?? searchFormatsForQuery[0]?.type;
  const searchTemplate = matchingSearchTemplates[0] ?? templates.find(item => item.type === searchType);
  const searchExamples = searchType ? examplesByType[searchType] ?? [] : [];
  const showSearchResults = normalizedSearch.length > 0 &&
    (active === "Home" || active === "Templates") &&
    !selectedTemplate;
  const renderHomeTemplateCard = (item: typeof templates[number]) => (
    <button className="home-template-card" key={item.title} type="button" onClick={() => chooseTemplate(item)}>
      <div className="home-template-image">
        <img
          src={`https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=640&h=420&q=82`}
          alt={`${item.title} photo template`}
          loading="lazy"
          decoding="async"
        />
        <span>{item.type}</span>
      </div>
      <strong>{item.title}</strong>
      <small>{item.size}</small>
    </button>
  );

  if (!authChecked) {
    return (
      <main className="auth-loading-screen" aria-live="polite" style={pixoraBackgroundStyle}>
        <div className="brand"><div className="brand-icon"><img src={pixoraIconUrl} alt="" /></div><span>PIX<span>ORA</span></span></div>
        <p>Checking your workspace…</p>
      </main>
    );
  }

  if (supabase && !user) {
    return (
      <>
        <main className="auth-loading-screen" aria-hidden="true" style={pixoraBackgroundStyle}>
          <div className="brand"><div className="brand-icon"><img src={pixoraIconUrl} alt="" /></div><span>PIX<span>ORA</span></span></div>
        </main>
        <AuthDialog onClose={() => undefined} startAtWelcome />
      </>
    );
  }

  if (openProjectId) {
    return (
      <Editor
        projectId={openProjectId}
        userId={user?.id}
        onBack={closeEditor}
        onUpgrade={() => {
          closeEditor();
          navigate('Premium');
        }}
      />
    );
  }

  if (sharedProject) {
    return (
      <main className="public-share-page">
        <section className="public-share-card">
          <div className="brand"><div className="brand-icon"><img src={pixoraIconUrl} alt="" /></div><span>PIX<span>ORA</span></span></div>
          <div className="eyebrow">SHARED DESIGN</div>
          <h1>{sharedProject.name}</h1>
          <p>This PIXORA design was shared with you.</p>
        </section>
      </main>
    );
  }

  return (
    <div className="app-shell" style={pixoraBackgroundStyle}>
      {!authDialogOpen && <InstallPrompt />}
      <aside className={`sidebar ${sidebarExpanded ? 'sidebar-expanded' : ''}`}>
        <div className="sidebar-scroll-area">
          <button
            className="sidebar-toggle"
            type="button"
            aria-label={sidebarExpanded ? 'Collapse navigation' : 'Expand navigation'}
            aria-expanded={sidebarExpanded}
            onClick={() => setSidebarExpanded(expanded => !expanded)}
          >
            {sidebarExpanded ? '×' : '☰'}
          </button>
          <div className="brand">
            <div className="brand-icon"><img src={pixoraIconUrl} alt="" /></div>
            <span>PIX<span>ORA</span></span>
          </div>

          <button className="create-button" onClick={() => createProject()}>
            <span>＋</span> Create a design
          </button>

          <div className="menu-label">WORKSPACE</div>
          <nav className="nav-menu">
            {menu.map(([icon, name]) => (
              <button
                key={name}
                type="button"
                className={`nav-item ${active === name ? "active" : ""}`}
                onClick={() => {
                  navigate(name);
                  if (window.innerWidth <= 760) setSidebarExpanded(false);
                }}
              >
                <span className="nav-icon"><AppIcon icon={icon} /></span>
                {name}
              </button>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="upgrade-card">
              <div className="upgrade-star"><AppIcon icon="✦" image="photo-1626785774573-4b799315345d" /></div>
              <strong>Unlock your creativity</strong>
              <p>Get premium templates and AI tools.</p>
              <button onClick={() => navigate('Premium')}>Explore Premium ↗</button>
            </div>
            <div className="profile">
              <div className="avatar">{accountInitial}</div>
              <div>
                <strong>{accountIdentifier ?? 'Guest workspace'}</strong>
                <small>{user ? cloudStatus : 'Local save only'}</small>
              </div>
              <button className="profile-dots" onClick={user ? signOut : () => {
                if (supabase) setAuthDialogOpen(true);
                else setCloudError('To enable accounts, configure Supabase using the steps in README.md.');
              }}>
                {user ? 'Sign out' : 'Sign in'}
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> {active}</div>
          <div className="top-actions">
            <label className="search-box">
              <span>⌕</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates, designs..."
              />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button" aria-label="Notifications">♧</button>
            <div className="account-menu" ref={profileMenuRef}>
              <button
                className="top-avatar"
                aria-label={user ? 'Open account menu' : 'Sign in'}
                aria-haspopup={user ? 'menu' : undefined}
                aria-expanded={user ? profileMenuOpen : undefined}
                title={accountIdentifier ?? (supabase ? 'Sign in' : 'Configure Supabase to enable accounts')}
                onClick={user ? () => setProfileMenuOpen(open => !open) : () => {
                  if (supabase) setAuthDialogOpen(true);
                  else setCloudError('To enable accounts, configure Supabase using the steps in README.md.');
                }}
              >
                {accountInitial}
              </button>
              {user && profileMenuOpen && (
                <div className="account-dropdown" role="menu" aria-label="Account options">
                  <div className="account-dropdown-user">
                    <strong>{accountIdentifier ?? 'PIXORA account'}</strong>
                    {user.phone && user.email && <small>{user.phone}</small>}
                  </div>
                  <button type="button" role="menuitem" onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('Account');
                  }}>
                    Manage account
                  </button>
                  <button type="button" role="menuitem" onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('Projects');
                  }}>
                    My projects
                  </button>
                  <button type="button" role="menuitem" onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('Premium');
                  }}>
                    Explore Premium
                  </button>
                  <button type="button" role="menuitem" className="account-dropdown-signout" onClick={() => {
                    setProfileMenuOpen(false);
                    void signOut();
                  }}>
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          <style>{`
            .smart-feature-page {
              width: 100%;
              min-width: 0;
            }
            .smart-audio-layout {
              display: grid;
              grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
              gap: 22px;
              align-items: start;
              margin-top: 24px;
            }
            .smart-tool-grid {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 12px;
            }
            .smart-tool-grid button,
            .smart-ai-tools-grid button {
              min-width: 0;
              min-height: 90px;
              padding: 16px;
              border: 1px solid #e8e4f2;
              border-radius: 15px;
              background: #ffffff;
              color: #302b55;
              display: flex;
              flex-direction: column;
              align-items: flex-start;
              justify-content: center;
              gap: 9px;
              text-align: left;
              cursor: pointer;
              transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
            }
            .smart-tool-grid button:hover,
            .smart-ai-tools-grid button:hover {
              border-color: #9b83ef;
              background: #faf8ff;
              transform: translateY(-2px);
            }
            .smart-tool-grid button.active {
              border-color: #7555ed;
              background: #f4f0ff;
              box-shadow: 0 0 0 2px rgba(117, 85, 237, 0.08);
            }
            .smart-tool-grid button > span,
            .smart-ai-tools-grid button > span {
              width: 32px;
              height: 32px;
              display: grid;
              place-items: center;
              border-radius: 10px;
              background: #f0ebff;
              color: #7555ed;
              font-size: 19px;
            }
            .smart-tool-grid button > span.tool-photo,
            .smart-ai-tools-grid button > span.tool-photo {
              width: 52px;
              height: 52px;
              overflow: hidden;
              border-radius: 12px;
              background: #ebe7f5;
              box-shadow: inset 0 0 0 1px rgba(83, 70, 130, 0.08);
            }
            .smart-ai-tools-grid button > span.tool-photo {
              width: 100%;
              height: 86px;
              border-radius: 11px;
            }
            .tool-photo img {
              width: 100%;
              height: 100%;
              display: block;
              object-fit: cover;
            }
            .smart-tool-grid button strong,
            .smart-ai-tools-grid button strong {
              font-size: 13px;
              line-height: 1.4;
            }
            .smart-ai-tools-grid {
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 14px;
              margin-top: 24px;
            }
            .smart-ai-tools-grid button {
              min-height: 150px;
            }
            .smart-ai-tools-grid button small {
              color: #817b95;
              font-size: 12px;
              line-height: 1.5;
            }
            .smart-ai-tools-grid button b {
              margin-top: auto;
              color: #7555ed;
              font-size: 12px;
            }
            .smart-page-note {
              margin-top: 16px;
              color: #817b95;
              font-size: 12px;
              line-height: 1.6;
            }
            .smart-audio-layout .ai-generation-panel {
              position: sticky;
              top: 18px;
              min-width: 0;
            }
            .smart-audio-layout textarea,
            .smart-audio-layout select {
              width: 100%;
              box-sizing: border-box;
            }
            @media (max-width: 1050px) {
              .smart-audio-layout {
                grid-template-columns: 1fr;
              }
              .smart-audio-layout .ai-generation-panel {
                position: static;
              }
            }
            @media (max-width: 760px) {
              .smart-tool-grid,
              .smart-ai-tools-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
              }
            }
            @media (max-width: 460px) {
              .smart-tool-grid,
              .smart-ai-tools-grid {
                grid-template-columns: 1fr;
              }
            }
          `}</style>

          {!supabase && (
            <div className="cloud-setup-notice" role="status">
              <strong>Local mode</strong>
              <span>Cloud accounts are not connected yet. Configure Supabase to enable sign-in and cross-device project sync.</span>
            </div>
          )}
          {cloudError && <div className="cloud-error-notice" role="alert">{cloudError}</div>}
          {showSearchResults ? (
            <section className="search-results-page">
              <div className="search-results-heading">
                <div className="eyebrow">PIXORA SEARCH</div>
                <h1>Results for “{search.trim()}”</h1>
                <p>Choose a format to start, or pick a photo example to customize.</p>
              </div>

              {searchFormatsForQuery.length > 0 && (
                <section className="search-format-section">
                  <div className="section-heading">
                    <div><h2>Start with a format</h2><p>Popular sizes and design types</p></div>
                  </div>
                  <div className="search-format-row">
                    {searchFormatsForQuery.map(format => (
                      <button
                        className="search-format-card"
                        key={format.title}
                        type="button"
                        onClick={() => createProject(format.title, format.templateTitle)}
                      >
                        <span className={`quick-icon ${format.type === "Social Media" ? "pink" : format.type === "Presentation" ? "blue" : "purple"}`}>
                          <AppIcon icon={format.icon} image={templates.find(template => template.title === format.templateTitle)?.image} />
                        </span>
                        <strong>{format.title}</strong>
                        <small>{format.size}</small>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {searchTemplate && searchExamples.length > 0 && (
                <section className="search-example-section">
                  <div className="section-heading">
                    <div><h2>Photo templates for {searchType}</h2><p>Choose a design, then edit its text and details in the editor.</p></div>
                    <button className="view-all" type="button" onClick={() => { setCategory(searchType ?? "All"); navigate("Templates"); }}>Browse all →</button>
                  </div>
                  <div className="search-example-grid">
                    {searchExamples.map((example, index) => (
                      <button
                        className="search-example-card"
                        key={`${searchType}-${example.name}`}
                        type="button"
                        onClick={() => void createExampleProject(searchTemplate, example, index)}
                      >
                        <img
                          src={`https://images.unsplash.com/${example.image}?auto=format&fit=crop&w=600&h=420&q=82`}
                          alt={`${searchType} example: ${example.name}`}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="search-example-overlay"><strong>{example.name}</strong><small>Edit this design ↗</small></span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {searchFormatsForQuery.length === 0 && searchExamples.length === 0 && (
                <div className="search-empty-state">
                  <span>⌕</span>
                  <h2>No matching designs yet</h2>
                  <p>Try another search, like Instagram, presentation, video, or logo.</p>
                </div>
              )}
            </section>
          ) : active === 'Account' ? (
            <section className="account-settings-section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">YOUR PROFILE</div>
                  <h1>Manage account</h1>
                  <p>Review your sign-in details and keep your account secure.</p>
                </div>
              </div>
              {user ? (
                <div className="account-settings-grid">
                  <article className="account-settings-card">
                    <h2>Account details</h2>
                    <dl>
                      <div><dt>Email</dt><dd>{user.email || 'Not added'}</dd></div>
                      <div><dt>Phone</dt><dd>{user.phone || 'Not added'}</dd></div>
                      <div><dt>Account created</dt><dd>{new Date(user.created_at).toLocaleDateString()}</dd></div>
                    </dl>
                  </article>
                  <form className="account-settings-card account-password-form" onSubmit={changeAccountPassword}>
                    <h2>Change password</h2>
                    <label htmlFor="account-new-password">New password</label>
                    <input
                      id="account-new-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={accountPassword}
                      onChange={event => setAccountPassword(event.target.value)}
                    />
                    <label htmlFor="account-confirm-password">Confirm new password</label>
                    <input
                      id="account-confirm-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={accountPasswordConfirm}
                      onChange={event => setAccountPasswordConfirm(event.target.value)}
                    />
                    {accountPasswordMessage && <p className="account-form-message" role="status">{accountPasswordMessage}</p>}
                    {accountPasswordError && <p className="account-form-error" role="alert">{accountPasswordError}</p>}
                    <button className="hero-button" type="submit" disabled={accountPasswordBusy}>
                      {accountPasswordBusy ? 'Updating…' : 'Update password'}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="team-empty">
                  <div><strong>You are signed out</strong><small>Sign in to manage your account.</small></div>
                  <button className="hero-button" type="button" onClick={() => setAuthDialogOpen(true)}>Sign in</button>
                </div>
              )}
            </section>
          ) : active === 'Team' ? (
            <section className="team-section">
              <div className="section-heading">
                <div><div className="eyebrow">TEAM WORKSPACE</div><h1>Members</h1><p>Invite and manage people in your workspace.</p></div>
                <button className="hero-button" onClick={() => setCloudError('Team invitations will activate when workspace billing is enabled.')}>Invite member</button>
              </div>
              <div className="team-empty">
                <div className="avatar">{user?.email?.charAt(0).toUpperCase() ?? 'U'}</div>
                <div><strong>{user?.email ?? 'Guest'}</strong><small>Owner</small></div>
              </div>
            </section>
          ) : active === 'Assets' ? (
            <section className="studio-section">
              <div className="section-heading"><div><div className="eyebrow">PIXORA ASSETS</div><h1>Photos, videos and fonts</h1><p>Organize reusable media and brand assets in one workspace.</p></div></div>
              <div className="asset-dashboard-grid">
                {[
                  ['Photos','Upload and organize image files','photo-1500530855697-b586d89ba3ee'],
                  ['Videos','Store clips and video exports','photo-1492724441997-5dc865305a75'],
                  ['Audio','Manage music and voice recordings','photo-1493225457124-a3eb161ffa5f'],
                  ['Fonts','Add and manage brand fonts','photo-1455390582262-044cdead277a'],
                  ['Graphics','Reusable shapes, icons and illustrations','photo-1561070791-2526d30994b5'],
                  ['Uploads','Files imported from your device','photo-1559028012-481c04fa702d']
                ].map(([name, description, image]) => (
                  <button type="button" key={name} onClick={() => navigate('Design Editor')}>
                    <span className="asset-card-image">
                      <img src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=420&h=260&q=82`} alt="" loading="lazy" />
                    </span>
                    <strong>{name}</strong><small>{description}</small>
                  </button>
                ))}
              </div>
            </section>
          ) : active === 'Apps' ? (
            <section className="studio-section">
              <div className="section-heading"><div><div className="eyebrow">PIXORA ECOSYSTEM</div><h1>Apps and integrations</h1><p>Connect productivity, social, storage and collaboration tools.</p></div></div>
              <div className="asset-dashboard-grid">
                {[
                  ['Google Drive','Import and sync files','G'],
                  ['Cloud Storage','Manage project backups','☁'],
                  ['Instagram','Schedule and publish content','◎'],
                  ['YouTube','Upload video projects','▶'],
                  ['Slack','Share team updates','S'],
                  ['Zapier','Automate creative workflows','⚡']
                ].map(([name, description, icon]) => (
                  <button type="button" key={name} onClick={() => setCloudError(`${name} integration is available after app connection setup.`)}>
                    <span>{icon}</span><strong>{name}</strong><small>{description}</small>
                  </button>
                ))}
              </div>
            </section>
          ) : active === 'Design Editor' ? (
            <section className="studio-section">
              <div className="section-heading"><div><div className="eyebrow">DESIGN EDITOR</div><h1>Graphics and posters</h1><p>Open the full editor or start from a ready-made template.</p></div></div>
              <div className="studio-grid">
                <button type="button" onClick={() => createProject('Untitled design')}><span>＋</span><strong>Blank design</strong><small>Open the editable canvas</small></button>
                <button type="button" onClick={() => navigate('Templates')}><span>▦</span><strong>Choose template</strong><small>Browse ready-made graphics and posters</small></button>
              </div>
            </section>
          ) : active === 'Admin' ? (
            <section className="admin-section">
              <div className="section-heading"><div><div className="eyebrow">CONTROL CENTER</div><h1>Admin dashboard</h1><p>Workspace usage and account overview.</p></div></div>
              <div className="admin-grid">
                <article><small>Projects</small><strong>{projects.length}</strong></article>
                <article><small>Plan</small><strong>Free</strong></article>
                <article><small>Account</small><strong>{user ? 'Active' : 'Guest'}</strong></article>
              </div>
            </section>
          ) : active === 'Roadmap' ? (
            <section className="roadmap-section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">PIXORA DEVELOPMENT ROADMAP</div>
                  <h1>Built for a complete creative AI platform</h1>
                  <p>Seven phases covering the editor, AI studios, collaboration and global scale.</p>
                </div>
                <span className="roadmap-progress">7 phases</span>
              </div>
              <div className="roadmap-timeline">
                {[
                  ['01','Professional Editor','Text controls, layers, elements, drag and drop, crop, resize, undo and redo, multi-page design and export.','In Progress','editor'],
                  ['02','AI Design Studio','Prompt-to-design, text-to-image, AI posters, AI logos, AI layouts, design variations and AI editing.','Available','ai'],
                  ['03','AI Photo Studio','Background removal, object removal, image enhancement, generative fill, upscaling and photo restyle.','Available','photo'],
                  ['04','AI Video Studio','Text-to-video, image-to-video, AI voiceover, captions, reels, shorts and timeline editing.','Prototype','video'],
                  ['05','Documents & Presentation','AI PPT, PDF editor, resume builder, reports and infographics.','Available','document'],
                  ['06','Advanced AI Agent','Multi-step creative agent, website builder, UI generator, automation and social media manager.','Prototype','agent'],
                  ['07','Business & Scale','Subscriptions, credits, team plans, cloud storage, collaboration, analytics and global launch.','Planned','business']
                ].map(([number, title, description, status, tone]) => (
                  <article className={`roadmap-phase roadmap-${tone}`} key={number}>
                    <div className="roadmap-number">{number}</div>
                    <div className="roadmap-phase-content">
                      <div className="roadmap-title-row">
                        <h2>{title}</h2>
                        <span className={`roadmap-status roadmap-status-${status.toLowerCase().replace(' ', '-')}`}>{status}</span>
                      </div>
                      <p>{description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : active === 'Templates' && selectedTemplate ? (
            <section className="template-examples-section">
              <button className="view-all" type="button" onClick={() => setSelectedTemplate(null)}>← All templates</button>
              <div className="section-heading">
                <div>
                  <div className="eyebrow">{selectedTemplate.type.toUpperCase()} EXAMPLES</div>
                  <h1>{selectedTemplate.title}</h1>
                  <p>Pick an example to open it in the editor. Change anything you like, or download it from the editor.</p>
                </div>
              </div>
              <div className="template-examples-grid">
                {(examplesByType[selectedTemplate.type] ?? []).map((example, index) => (
                  <article className="template-example-card" key={`${selectedTemplate.title}-${example.name}`}>
                    <div className={`template-photo-preview ${selectedTemplate.style}`}>
                      <img
                        src={`https://images.unsplash.com/${example.image}?auto=format&fit=crop&w=800&h=500&q=82`}
                        alt={`${selectedTemplate.title} example: ${example.name}`}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="template-photo-type">{example.name}</span>
                      <div className="template-photo-caption">
                        <strong>{selectedTemplate.headline}</strong>
                        <small>{selectedTemplate.subtitle}</small>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="template-example-action"
                      onClick={() => void createExampleProject(selectedTemplate, example, index)}
                    >
                      Edit & download ↗
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ) : active === 'Templates' ? (
            <section className="template-library-section">
              <div className="section-heading"><div><div className="eyebrow">TEMPLATE LIBRARY</div><h1>Pick a design you love</h1><p>Choose any template below, then edit its text, colors, and layers in the editor.</p></div></div>
              <div className="category-tabs">
                {categories.map(item => (
                  <button key={item} className={category === item ? 'category active-category' : 'category'} onClick={() => setCategory(item)}>{item}</button>
                ))}
              </div>
              <div className="template-grid">
                {filteredTemplates.map(item => (
                  <button className="template-card" key={item.title} onClick={() => chooseTemplate(item)}>
                    <div className={`template-photo-preview ${item.style}`}>
                      <img
                        src={`https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=800&q=85`}
                        alt={`${item.title} template preview`}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="template-photo-type">{item.type}</span>
                      <div className="template-photo-caption">
                        <strong>{item.headline}</strong>
                        <small>{item.subtitle}</small>
                      </div>
                    </div>
                    <div className="template-info"><div><strong>{item.title}</strong><small>{item.type} · {item.size}</small></div><span>Customize ↗</span></div>
                  </button>
                ))}
              </div>
            </section>
          ) : active === 'Voices' ? (
            <section className="studio-section smart-feature-page">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">PIXORA VOICE STUDIO</div>
                  <h1>AI Voices & Speech</h1>
                  <p>Create voiceovers, narrations, dubbing and speech content.</p>
                </div>
              </div>

              <div className="smart-audio-layout">
                <div className="smart-tool-grid">
                  {[
                    'AI Voice Generator',
                    'Text to Speech',
                    'Voice Cloning',
                    'Voice Changer',
                    'AI Dubbing',
                    'Voice Translation',
                    'AI Narration',
                    'Podcast Voice Generator',
                    'Character Voices',
                    'Emotion Control',
                    'Speech to Text',
                    'Noise Cleaner'
                  ].map((tool, index) => (
                    <button
                      key={tool}
                      type="button"
                      className={selectedVoiceTool === tool ? 'active' : ''}
                      onClick={() => {
                        setSelectedVoiceTool(tool);
                        setAiError('');
                      }}
                    >
                      <span className="tool-photo">
                        <img
                          src={`https://images.unsplash.com/${voiceToolPhotos[index]}?auto=format&fit=crop&w=240&h=180&q=82`}
                          alt=""
                          loading="lazy"
                        />
                      </span>
                      <strong>{tool}</strong>
                    </button>
                  ))}
                </div>

                <div className="ai-generation-panel">
                  <div className="ai-generation-heading">
                    <span className="ai-spark">♫</span>
                    <div>
                      <strong>{selectedVoiceTool}</strong>
                      <small>PIXORA AI Voice Studio</small>
                    </div>
                  </div>

                  <label htmlFor="smart-voice-prompt">Your text or instructions</label>
                  <textarea
                    id="smart-voice-prompt"
                    value={aiPrompt}
                    onChange={event => {
                      setAiPrompt(event.target.value);
                      setAiError('');
                    }}
                    rows={6}
                    placeholder="Enter the text you want to convert into a natural-sounding voice..."
                  />

                  <label htmlFor="smart-voice-style">Voice style</label>
                  <select id="smart-voice-style" defaultValue="Natural">
                    <option>Natural</option>
                    <option>Professional</option>
                    <option>Friendly</option>
                    <option>Energetic</option>
                    <option>Cinematic</option>
                    <option>Storytelling</option>
                  </select>

                  <button
                    className="ai-generate-button"
                    type="button"
                    disabled={!aiPrompt.trim()}
                    onClick={() => setAiError(
                      'Voice generation is not connected yet. An AI audio provider must be connected before audio can be generated.'
                    )}
                  >
                    <span>♫</span> Generate voice
                  </button>

                  {aiError && (
                    <p className="ai-generation-error" role="alert">{aiError}</p>
                  )}

                  <p className="smart-page-note">
                    Select a voice tool and enter your text. Actual audio generation requires an AI voice provider connection.
                  </p>
                </div>
              </div>
            </section>
          ) : active === 'Music & SFX' ? (
            <section className="studio-section smart-feature-page">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">PIXORA MUSIC STUDIO</div>
                  <h1>Music & Sound Effects</h1>
                  <p>Create background music, beats, sound effects and audio for your projects.</p>
                </div>
              </div>

              <div className="smart-audio-layout">
                <div className="smart-tool-grid">
                  {[
                    'AI Music Generator',
                    'Text to Music',
                    'Instrumental Generator',
                    'Background Music',
                    'SFX Generator',
                    'Sound Effects Library',
                    'AI Beat Maker',
                    'Loop Generator',
                    'Music Extender',
                    'Vocal Remover',
                    'Audio Cleaner',
                    'Audio to Text'
                  ].map((tool, index) => (
                    <button
                      key={tool}
                      type="button"
                      className={selectedMusicTool === tool ? 'active' : ''}
                      onClick={() => {
                        setSelectedMusicTool(tool);
                        setAiError('');
                      }}
                    >
                      <span className="tool-photo">
                        <img
                          src={`https://images.unsplash.com/${musicToolPhotos[index]}?auto=format&fit=crop&w=240&h=180&q=82`}
                          alt=""
                          loading="lazy"
                        />
                      </span>
                      <strong>{tool}</strong>
                    </button>
                  ))}
                </div>

                <div className="ai-generation-panel">
                  <div className="ai-generation-heading">
                    <span className="ai-spark">♪</span>
                    <div>
                      <strong>{selectedMusicTool}</strong>
                      <small>PIXORA AI Music Studio</small>
                    </div>
                  </div>

                  <label htmlFor="smart-music-prompt">Describe your audio</label>
                  <textarea
                    id="smart-music-prompt"
                    value={aiPrompt}
                    onChange={event => {
                      setAiPrompt(event.target.value);
                      setAiError('');
                    }}
                    rows={6}
                    placeholder="Example: Create cinematic background music with piano, strings and a suspenseful atmosphere..."
                  />

                  <label htmlFor="smart-music-style">Music style</label>
                  <select id="smart-music-style" defaultValue="Cinematic">
                    <option>Cinematic</option>
                    <option>Lo-fi</option>
                    <option>Pop</option>
                    <option>Electronic</option>
                    <option>Ambient</option>
                    <option>Corporate</option>
                    <option>Horror</option>
                    <option>Instrumental</option>
                  </select>

                  <button
                    className="ai-generate-button"
                    type="button"
                    disabled={!aiPrompt.trim()}
                    onClick={() => setAiError(
                      'Music generation is not connected yet. An AI music provider must be connected before audio can be generated.'
                    )}
                  >
                    <span>♪</span> Generate music
                  </button>

                  {aiError && (
                    <p className="ai-generation-error" role="alert">{aiError}</p>
                  )}

                  <p className="smart-page-note">
                    Choose a music tool and describe your idea. Actual audio generation requires an AI music provider connection.
                  </p>
                </div>
              </div>
            </section>
          ) : active === 'AI Tools' ? (
            <section className="studio-section smart-feature-page">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">PIXORA AI ECOSYSTEM</div>
                  <h1>Explore AI Tools</h1>
                  <p>All your creative AI tools in one place. Select a tool to open its workspace.</p>
                </div>
              </div>

              <div className="smart-ai-tools-grid">
                {[
                  {
                    name: 'AI Design Generator',
                    description: 'Create editable designs from text prompts.',
                    onClick: () => {
                      setAiMode('Text to Design');
                      navigate('AI Studio');
                    }
                  },
                  {
                    name: 'AI Photo Editor',
                    description: 'Enhance, retouch and transform photos.',
                    onClick: () => navigate('AI Photo Editor')
                  },
                  {
                    name: 'AI Video Generator',
                    description: 'Create videos from text and images.',
                    onClick: () => navigate('Video Studio')
                  },
                  {
                    name: 'AI Writing Studio',
                    description: 'Generate articles, ads and captions.',
                    onClick: () => navigate('AI Writing Studio')
                  },
                  {
                    name: 'AI Presentation Maker',
                    description: 'Create presentations from a prompt.',
                    onClick: () => {
                      setDocumentMode('AI Presentation Generator');
                      navigate('Presentation & Documents');
                    }
                  },
                  {
                    name: 'AI Logo Maker',
                    description: 'Generate creative logo concepts.',
                    onClick: () => {
                      setAiMode('Text to Logo');
                      navigate('AI Studio');
                    }
                  },
                  {
                    name: 'AI Thumbnail Maker',
                    description: 'Create video and social thumbnails.',
                    onClick: () => {
                      setAiMode('Text to Thumbnail');
                      navigate('AI Studio');
                    }
                  },
                  {
                    name: 'Background Remover',
                    description: 'Prepare photos with a clean background.',
                    onClick: () => {
                      setPhotoTool('Background Remover');
                      navigate('AI Photo Editor');
                    }
                  },
                  {
                    name: 'Object Remover',
                    description: 'Remove unwanted objects from photos.',
                    onClick: () => {
                      setPhotoTool('Object Remover');
                      navigate('AI Photo Editor');
                    }
                  },
                  {
                    name: 'Image Upscaler',
                    description: 'Improve image resolution and clarity.',
                    onClick: () => {
                      setPhotoTool('Image Upscaler');
                      navigate('AI Photo Editor');
                    }
                  },
                  {
                    name: 'Social Media Creator',
                    description: 'Create content for social platforms.',
                    onClick: () => {
                      setAiMode('Text to Social Media Post');
                      navigate('AI Studio');
                    }
                  },
                  {
                    name: 'AI Resume Builder',
                    description: 'Prepare professional resumes.',
                    onClick: () => {
                      setDocumentMode('AI Resume Builder');
                      navigate('Presentation & Documents');
                    }
                  },
                  {
                    name: 'AI Infographic Maker',
                    description: 'Turn information into visual content.',
                    onClick: () => {
                      setAiMode('Text to Infographic');
                      navigate('AI Studio');
                    }
                  },
                  {
                    name: 'AI Website Builder',
                    description: 'Create website design concepts.',
                    onClick: () => {
                      setAiMode('Text to Website Design');
                      navigate('AI Studio');
                    }
                  },
                  {
                    name: 'AI App UI Builder',
                    description: 'Create mobile and web interface concepts.',
                    onClick: () => {
                      setAiMode('Text to App UI Design');
                      navigate('AI Studio');
                    }
                  },
                  {
                    name: 'AI Voice Generator',
                    description: 'Create voiceovers and narration.',
                    onClick: () => navigate('Voices')
                  },
                  {
                    name: 'AI Music Generator',
                    description: 'Create music and sound effects.',
                    onClick: () => navigate('Music & SFX')
                  },
                  {
                    name: 'AI Translation',
                    description: 'Translate and adapt written content.',
                    onClick: () => {
                      setWritingMode('Translation');
                      navigate('AI Writing Studio');
                    }
                  }
                ].map((tool, index) => (
                  <button
                    type="button"
                    key={tool.name}
                    onClick={tool.onClick}
                  >
                    <span className="tool-photo">
                      <img
                        src={`https://images.unsplash.com/${aiToolPhotos[index]}?auto=format&fit=crop&w=420&h=240&q=82`}
                        alt=""
                        loading="lazy"
                      />
                    </span>
                    <strong>{tool.name}</strong>
                    <small>{tool.description}</small>
                    <b>Open tool ↗</b>
                  </button>
                ))}
              </div>
            </section>
          ) : ['AI Studio', 'AI Tutor', 'Video Studio', 'Brand Kit', 'Photo Editor', 'AI Photo Editor', 'AI Writing Studio', 'Presentation & Documents'].includes(active) ? (
            <section className="studio-section">
              <div className="section-heading">
                <div><div className="eyebrow">PIXORA STUDIO</div><h1>{active}</h1>
                  <p>{active === 'AI Tutor' ? 'Ask questions, explain ideas, and get step-by-step help.'
                    : active === 'AI Studio' ? 'Generate and customize a new creative direction.'
                    : active === 'Video Studio' ? 'Create a canvas sized for short-form and YouTube videos.'
                    : active === 'AI Photo Editor' ? 'Transform, enhance, restore, and create professional photos.'
                    : active === 'AI Writing Studio' ? 'Turn an idea into ready-to-use content.'
                    : active === 'Presentation & Documents' ? 'Create presentations and documents from a prompt.'
                    : active === 'Brand Kit' ? 'Keep your brand colors and identity ready.'
                    : 'Upload an image and start editing it in the design workspace.'}</p>
                </div>
              </div>
              {active === 'AI Photo Editor' && (
                <div className="ai-studio-layout">
                  <div className="ai-tool-grid">
                    {[
                      'Background Remover','Background Generator','Object Remover','Object Replacement','AI Photo Enhancer',
                      'Image Upscaler','AI Face Retouch','AI Portrait','AI Relight','AI Colorize','AI Expand','AI Eraser',
                      'AI Inpainting','AI Outpainting','Blur and Focus','Smart Crop','Image Restoration','Photo to Cartoon',
                      'Photo to Anime','Photo to 3D Art','Sketch to Image','Multi Photo Collage','AI Product Photography',
                      'Virtual Background','Old Photo Colorization'
                    ].map(tool => (
                      <button key={tool} className={photoTool === tool ? 'active' : ''} type="button" onClick={() => setPhotoTool(tool)}>
                        <span>✦</span><strong>{tool}</strong>
                      </button>
                    ))}
                  </div>
                  <div className="ai-generation-panel">
                    <div className="ai-generation-heading"><span className="ai-spark">◉</span><div><strong>{photoTool}</strong><small>Upload or describe a photo transformation</small></div></div>
                    <label htmlFor="photo-upload">Source image</label>
                    <input id="photo-upload" type="file" accept="image/*" className="ai-file-input" />
                    <label htmlFor="photo-prompt">AI instructions</label>
                    <textarea id="photo-prompt" value={aiPrompt} onChange={event => setAiPrompt(event.target.value)} rows={4} placeholder="Example: Remove the background, keep natural edges, and place the portrait in a clean studio..." />
                    <button className="ai-generate-button" type="button" disabled={!aiPrompt.trim()} onClick={() => createProject(`${photoTool} design`, aiPrompt.trim())}><span>✦</span> Apply {photoTool}</button>
                  </div>
                </div>
              )}

              {active === 'Video Studio' && (
                <div className="ai-studio-layout">
                  <div className="ai-video-column">
                    <h3>Video Generation</h3>
                    <div className="ai-tool-list">
                      {['Text to Video','Image to Video','Script to Video','Photo Animation','AI Cinematic Video','AI Product Advertisement','AI Explainer Video','AI Story Video','AI Horror Video','AI Reels Generator','AI Shorts Generator','AI Intro and Outro Generator'].map(tool => (
                        <button key={tool} type="button" className={videoMode === tool ? 'active' : ''} onClick={() => setVideoMode(tool)}>{tool}</button>
                      ))}
                    </div>
                    <h3>Video Editing</h3>
                    <div className="ai-tool-list">
                      {['Background Removal','Object Removal','Auto Captions','Auto Subtitles','AI Voiceover','Text to Speech','Speech to Text','Noise Removal','Audio Enhancement','Auto Scene Detection','Smart Video Cutting','Video Stabilization','Slow Motion','AI Transitions','Auto Reframing','Green Screen','Video Upscaling'].map(tool => (
                        <button key={tool} type="button" onClick={() => setVideoMode(tool)}>{tool}</button>
                      ))}
                    </div>
                    <h3>Advanced</h3>
                    <div className="ai-tool-list">
                      {['AI Avatar','AI Talking Photo','AI Lip Sync','AI Dubbing','Voice Translation','Multi-language Subtitles','Automatic Highlight Detection','Long Video to Shorts','Podcast to Clips','AI Storyboard Generator'].map(tool => (
                        <button key={tool} type="button" onClick={() => setVideoMode(tool)}>{tool}</button>
                      ))}
                    </div>
                  </div>
                  <div className="ai-generation-panel">
                    <div className="ai-generation-heading"><span className="ai-spark">▶</span><div><strong>{videoMode}</strong><small>Describe the video, script, style, or edit</small></div></div>
                    <label htmlFor="video-prompt">Prompt</label>
                    <textarea id="video-prompt" value={aiPrompt} onChange={event => setAiPrompt(event.target.value)} rows={6} placeholder="Example: Create a 30-second cinematic product ad with close-up shots, energetic music, and strong captions..." />
                    <button className="ai-generate-button" type="button" disabled={!aiPrompt.trim()} onClick={() => createProject(`${videoMode}: ${aiPrompt.trim().slice(0, 60)}`, aiPrompt.trim())}><span>▶</span> Generate video</button>
                  </div>
                </div>
              )}

              {active === 'AI Writing Studio' && (
                <div className="ai-studio-layout">
                  <div className="ai-tool-grid ai-writing-tools">
                    {[
                      'AI Blog Writer','AI Article Writer','AI Story Writer','AI Horror Story Writer','AI Script Writer','AI Advertisement Writer',
                      'AI Product Description','AI Instagram Captions','AI YouTube Titles','AI YouTube Description','AI Hashtag Generator',
                      'AI Email Writer','AI Resume Writer','AI Cover Letter','AI Business Proposal','AI Presentation Content',
                      'Grammar Correction','Text Rewriting','Text Summarizer','Translation','Tone Changer'
                    ].map(tool => (
                      <button key={tool} type="button" className={writingMode === tool ? 'active' : ''} onClick={() => setWritingMode(tool)}><span>✎</span><strong>{tool}</strong></button>
                    ))}
                  </div>
                  <div className="ai-generation-panel">
                    <div className="ai-generation-heading"><span className="ai-spark">✎</span><div><strong>{writingMode}</strong><small>Describe what you want to write</small></div></div>
                    <textarea value={aiPrompt} onChange={event => setAiPrompt(event.target.value)} rows={5} placeholder="Example: मेरे कपड़ों के brand के लिए एक bold और attractive advertisement लिखो..." />
                    <button className="ai-generate-button" type="button" disabled={!aiPrompt.trim() || aiGenerating} onClick={async () => {
                      setAiGenerating(true);
                      setAiError('');
                      try {
                        if (!user) {
                          setAuthDialogOpen(true);
                          throw new Error('Sign in to use AI writing.');
                        }
                        const result = await createAiJob(writingMode, 'text', aiPrompt.trim());
                        const text = (result.output as { text?: string })?.text;
                        setWritingOutput(`${writingMode}\n\n${text || 'No content was returned by the provider.'}`);
                      } catch (error) {
                        setAiError(error instanceof Error ? error.message : 'AI writing failed.');
                        if (error instanceof Error && error.message.toLowerCase().includes('credits')) navigate('Premium');
                      } finally {
                        setAiGenerating(false);
                      }
                    }}><span>✦</span> {aiGenerating ? 'Generating…' : `Generate content · ${aiCredits} credits`}</button>
                    {aiError && <p className="ai-generation-error" role="alert">{aiError}</p>}
                    {writingOutput && <div className="ai-writing-output"><strong>Generated result</strong><p>{writingOutput}</p></div>}
                  </div>
                </div>
              )}

              {active === 'Presentation & Documents' && (
                <div className="ai-studio-layout">
                  <div className="ai-tool-grid ai-document-tools">
                    {['Prompt to PPT','AI Presentation Generator','AI Slide Designer','AI Speaker Notes','AI Charts','AI Infographics','AI PDF Generator','PDF Editor','PDF to Word','Word to PDF','PPT to PDF','AI Resume Builder','AI Report Generator','AI Notes Generator','AI Document Summarizer','AI Table Generator','AI Mind Map','AI Flowchart'].map(tool => (
                      <button key={tool} type="button" className={documentMode === tool ? 'active' : ''} onClick={() => setDocumentMode(tool)}><span>▤</span><strong>{tool}</strong></button>
                    ))}
                  </div>
                  <div className="ai-generation-panel">
                    <div className="ai-generation-heading"><span className="ai-spark">▤</span><div><strong>{documentMode}</strong><small>Describe the presentation or document</small></div></div>
                    <textarea value={aiPrompt} onChange={event => setAiPrompt(event.target.value)} rows={6} placeholder="Example: Create an 8-slide investor presentation for a sustainable fashion startup..." />
                    <button className="ai-generate-button" type="button" disabled={!aiPrompt.trim()} onClick={() => createProject(`${documentMode}: ${aiPrompt.trim().slice(0, 60)}`, aiPrompt.trim())}><span>✦</span> Generate document</button>
                  </div>
                </div>
              )}

              <div className="studio-grid">
                <button onClick={() => createProject(`${active} design`)}>
                  <span>＋</span><strong>Create {active} design</strong><small>Open the editor and start creating</small>
                </button>
                {active === 'Brand Kit' && (
                  <div className="ai-generation-panel brand-profile-panel">
                    <div className="ai-generation-heading">
                      <span className="ai-spark">◆</span>
                      <div><strong>AI Brand Intelligence</strong><small>Apply this identity to every AI output</small></div>
                    </div>
                    <label htmlFor="brand-name">Brand name</label>
                    <input id="brand-name" value={brandName} onChange={event => setBrandName(event.target.value)} />
                    <div className="brand-color-row">
                      <label>Primary<input type="color" value={brandPrimary} onChange={event => setBrandPrimary(event.target.value)} /></label>
                      <label>Secondary<input type="color" value={brandSecondary} onChange={event => setBrandSecondary(event.target.value)} /></label>
                    </div>
                    <label>Heading font
                      <select value={brandHeadingFont} onChange={event => setBrandHeadingFont(event.target.value)}>
                        <option>Outfit</option><option>DM Sans</option><option>Georgia</option>
                      </select>
                    </label>
                    <label>Body font
                      <select value={brandBodyFont} onChange={event => setBrandBodyFont(event.target.value)}>
                        <option>DM Sans</option><option>Outfit</option><option>Georgia</option>
                      </select>
                    </label>
                    <button
                      type="button"
                      className="ai-generate-button"
                      disabled={!brandName.trim()}
                      onClick={async () => {
                        if (!user) {
                          setAuthDialogOpen(true);
                          return;
                        }
                        try {
                          await saveAiBrandProfile({
                            userId: user.id,
                            name: brandName.trim(),
                            logoUrl: null,
                            colors: [brandPrimary, brandSecondary, '#ffffff'],
                            headingFont: brandHeadingFont,
                            bodyFont: brandBodyFont,
                          });
                          setCloudStatus('Brand profile saved');
                        } catch (error) {
                          setAiError(error instanceof Error ? error.message : 'Could not save brand profile.');
                        }
                      }}
                    ><span>◆</span> Save brand identity</button>
                  </div>
                )}
                {(active === 'AI Studio' || active === 'AI Tutor') && (
                  <div className="ai-generation-panel">
                    <div className="ai-generation-heading">
                      <span className="ai-spark">✦</span>
                      <div><strong>AI Prompt to Design</strong><small>Describe the design you want to create</small></div>
                    </div>
                    <label htmlFor="ai-design-mode">Design type</label>
                    <select
                      id="ai-design-mode"
                      value={aiMode}
                      onChange={event => setAiMode(event.target.value)}
                    >
                      {[
                        'Text to Design', 'Text to Poster', 'Text to Logo', 'Text to Banner',
                        'Text to Thumbnail', 'Text to Advertisement', 'Text to Invitation',
                        'Text to Presentation', 'Text to Infographic', 'Text to Social Media Post',
                        'Text to Business Card', 'Text to Resume', 'Text to Website Design',
                        'Text to App UI Design'
                      ].map(mode => <option key={mode}>{mode}</option>)}
                    </select>
                    <label htmlFor="ai-design-prompt">Prompt</label>
                    <textarea
                      id="ai-design-prompt"
                      value={aiPrompt}
                      onChange={event => setAiPrompt(event.target.value)}
                      placeholder="Example: Create a modern launch poster for a coffee brand, warm colors, bold heading, elegant fonts..."
                      rows={5}
                    />
                    <button
                      className="ai-generate-button"
                      type="button"
                      disabled={!aiPrompt.trim() || aiGenerating}
                      onClick={() => void generateAiCreation()}
                    >
                      <span>✦</span> {aiGenerating ? `Generating… · ${aiCredits} credits` : `Generate with AI · ${aiCredits} credits`}
                    </button>
                    <button
                      type="button"
                      className="ai-repurpose-button"
                      disabled={!aiPrompt.trim() || repurposeBusy}
                      onClick={() => void repurposeForPlatforms()}
                    >
                      {repurposeBusy ? 'Creating 5 platform versions…' : '↗ Repurpose for 5 platforms'}
                    </button>
                    {aiError && <p className="ai-generation-error" role="alert">{aiError}</p>}
                  </div>
                )}
                {(active === 'AI Studio' || active === 'AI Tutor') && (
                  <div className="ai-advanced-section">
                    <div className="ai-advanced-heading"><span>✦</span><div><strong>Advanced AI Features</strong><small>Brand-aware, cross-format, and agent-powered creation</small></div></div>
                    <div className="ai-advanced-grid">
                      {[
                        ['AI Brand Intelligence','Reuse logo, colors, fonts, and brand identity'],
                        ['AI Social Media Manager','Create platform-specific content from one prompt'],
                        ['One Design – All Platforms','Convert one layout into posts, stories, and covers'],
                        ['AI Creative Assistant','Chat with AI to build and edit designs'],
                        ['AI Design Variations','Generate and choose from 5–10 variations'],
                        ['AI Mockup Generator','Create product, apparel, and packaging mockups'],
                        ['AI Design Agent','Complete multi-step design tasks autonomously'],
                        ['Reference to Design','Turn a reference image into an editable design'],
                        ['Sketch to Website','Convert a sketch into a responsive website'],
                        ['Screenshot to UI','Convert screenshots into editable UI layouts'],
                        ['AI Website Builder','Generate complete website designs'],
                        ['AI App UI Builder','Create mobile and web app interfaces'],
                        ['AI 3D Generator','Create 3D scenes and visual assets'],
                        ['AI Voice Studio','Generate, clone, and enhance voices'],
                        ['AI Music Generator','Compose music for projects and campaigns'],
                        ['AI Game Asset Generator','Generate characters, icons, and environments'],
                        ['AI Presentation Narrator','Create narrated presentation audio'],
                        ['AI Workflow Automation','Automate repetitive creative workflows'],
                        ['AI Localization','Adapt content for languages and regions'],
                        ['AI Accessibility Checker','Check contrast, readability, and accessibility']
                      ].map(([name, description]) => (
                        <button key={name} type="button" onClick={() => {
                          setAiPrompt(name);
                          setAiMode('Text to Design');
                        }}>
                          <span>✦</span><strong>{name}</strong><small>{description}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          ) : active === 'Projects' ? (
            <section className="all-projects-section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">YOUR WORKSPACE</div>
                  <h1>My projects</h1>
                  <p>{user ? 'Your designs sync to your account.' : 'Your designs are saved in this browser.'}</p>
                </div>
                <button className="hero-button project-create-button" onClick={() => createProject()}>＋ Create a design</button>
              </div>
              {sortedProjects.length === 0 ? (
                <div className="empty-projects">
                  <span><AppIcon icon="✦" image="photo-1500530855697-b586d89ba3ee" /></span>
                  <h2>Your next great idea starts here</h2>
                  <p>Create a design and it will appear here automatically.</p>
                  <button className="hero-button project-create-button" onClick={() => createProject()}>Create your first design →</button>
                </div>
              ) : (
                <div className="projects-grid all-projects-grid">
                  {sortedProjects.map(project => (
                    <article className="project-card project-record-card" key={project.id}>
                      <button
                        className="project-card-open"
                        onClick={() => openProject(project.id)}
                        aria-label={`Open ${project.name}`}
                      >
                        <span className="project-card-preview">S</span>
                        <strong>{project.name}</strong>
                        <small>Edited {new Date(project.updatedAt).toLocaleDateString()}</small>
                      </button>
                      <div className="project-card-actions">
                        <button onClick={() => duplicateProject(project)}>Make a copy</button>
                        <button onClick={() => void shareProject(project)} disabled={shareBusyId === project.id}>
                          {shareBusyId === project.id ? 'Creating…' : 'Share'}
                        </button>
                        <button onClick={() => removeProject(project.id)}>Delete</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : active === 'Premium' ? (
            <section className="billing-section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">PIXORA PREMIUM</div>
                  <h1>Choose your plan</h1>
                  <p>Secure checkout powered by PhonePe UPI.</p>
                </div>
              </div>
              <div className="billing-grid">
                <article className="billing-card">
                  <span className="billing-badge">FREE · NORMAL</span>
                  <div className="billing-price"><strong>₹0</strong><small>/forever</small></div>
                  <p>Start creating with your one-time 50 AI credits.</p>
                  <ul>
                    <li>50 starter AI credits</li>
                    <li>Basic templates and projects</li>
                    <li>Standard quality exports</li>
                  </ul>
                  <button className="hero-button" onClick={() => navigate('Home')}>Continue Free</button>
                </article>
                <article className="billing-card">
                  <span className="billing-badge">PRO · MONTHLY</span>
                  <div className="billing-price"><strong>₹199</strong><small>/month</small></div>
                  <p>More creative tools for everyday work.</p>
                  <ul>
                    <li>Unlimited saved projects</li>
                    <li>Premium templates</li>
                    <li>Cloud image storage</li>
                  </ul>
                  <button className="hero-button" onClick={() => void startPaidPlan('monthly')}>
                    Get Pro · ₹199/month
                  </button>
                </article>
                <article className="billing-card billing-card-featured">
                  <span className="billing-badge">PREMIUM · MONTHLY</span>
                  <div className="billing-price"><strong>₹499</strong><small>/month</small></div>
                  <p>High-quality exports and advanced AI workflows.</p>
                  <ul>
                    <li>Everything in Pro</li>
                    <li>HD and high-quality exports</li>
                    <li>Priority AI generation</li>
                  </ul>
                  <button className="hero-button" onClick={() => void startPaidPlan('premium_monthly')}>
                    Get Premium · ₹499/month
                  </button>
                </article>
                <article className="billing-card">
                  <span className="billing-badge">BEST VALUE · YEARLY</span>
                  <div className="billing-price"><strong>₹1499</strong><small>/year</small></div>
                  <p>PIXORA Pro for the whole year.</p>
                  <ul>
                    <li>Everything in Monthly</li>
                    <li>Priority exports</li>
                    <li>Save ₹889 per year</li>
                  </ul>
                  <button className="hero-button" onClick={() => void startPaidPlan('yearly')}>
                    Get Pro Yearly · ₹1499
                  </button>
                </article>
              </div>
              <p className="billing-note">UPI, PhonePe, Paytm and other supported methods are handled securely by PhonePe.</p>
            </section>
          ) : (
            <>
          <section className="home-discovery-hero">
            <div className="home-theme-switch" role="group" aria-label="Choose theme">
              <button
                type="button"
                className={theme === 'light' ? 'selected' : ''}
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
              >
                <span aria-hidden="true">☀</span> Light
              </button>
              <button
                type="button"
                className={theme === 'dark' ? 'selected' : ''}
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
              >
                <span aria-hidden="true">◐</span> Black
              </button>
            </div>
            <div className="eyebrow">YOUR PIXORA WORKSPACE</div>
            <h1>What will you create today?</h1>
            <p>Start with a format, find a photo template, and make it your own.</p>
            <div className="home-view-toggle" role="group" aria-label="Workspace pages">
              <button className="selected" type="button" onClick={() => navigate("Home")}>⌂ Home</button>
              <button type="button" onClick={() => navigate("Templates")}>▦ Templates</button>
            </div>
            <label className="home-search-box">
              <span aria-hidden="true">⌕</span>
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter') navigate('Templates');
                }}
                placeholder="Search Instagram, presentations, posters..."
                aria-label="Search design formats and photo templates"
              />
              <kbd>↵</kbd>
            </label>
            <div className="home-quick-row" aria-label="Popular design categories">
              {homeQuickLinks.map(item => (
                <button
                  type="button"
                  className="home-quick-link"
                  key={item.title}
                  onClick={() => {
                    setCategory(item.category);
                    navigate(item.destination);
                  }}
                >
                  <span className={`quick-icon ${item.color}`}>
                    <AppIcon icon={item.icon} image={templates.find(template => template.type === item.category)?.image} />
                  </span>
                  <strong>{item.title}</strong>
                </button>
              ))}
            </div>
          </section>

          <section className="home-section home-recent-section">
            <div className="section-heading">
              <div><h2>Recent Projects</h2><p>{user ? 'Your designs sync to your account.' : 'Your designs are saved in this browser.'}</p></div>
              {sortedProjects.length > 0 && <button className="view-all" type="button" onClick={() => navigate("Projects")}>See all →</button>}
            </div>
            {sortedProjects.length > 0 ? (
              <div className="home-card-strip">
                {sortedProjects.slice(0, 8).map(project => {
                  const preview = getProjectPreview(project.design);
                  return (
                    <button className="home-project-card" key={project.id} type="button" onClick={() => openProject(project.id)}>
                      <div className="home-project-image">
                        {preview ? <img src={preview} alt="" loading="lazy" /> : <AppIcon icon="✦" image="photo-1500530855697-b586d89ba3ee" />}
                      </div>
                      <strong>{project.name}</strong>
                      <small>Edited {new Date(project.updatedAt).toLocaleDateString()}</small>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="home-empty-design">
                <span><AppIcon icon="✦" image="photo-1500530855697-b586d89ba3ee" /></span>
                <div><strong>Your recent designs will show up here</strong><small>Pick a photo template below or start with a blank design.</small></div>
                <button type="button" onClick={() => createProject()}>＋ Create a design</button>
              </div>
            )}
          </section>

          <section className="home-section home-content-outputs">
            <div className="section-heading">
              <div><h2>Content Outputs</h2><p>Reusable scripts, captions, prompts and social posts from your generated projects.</p></div>
              <span className="content-count">0 saved</span>
            </div>
            <div className="content-output-grid">
              {[
                ['Create a cinematic trailer','0 shots','AI video'],
                ['Product launch script','0 scenes','Script'],
                ['Social media campaign','0 posts','Marketing'],
                ['Presentation outline','0 slides','Document']
              ].map(([title, meta, type]) => (
                <button type="button" key={title} onClick={() => navigate('AI Studio')}>
                  <div><strong>{title}</strong><span>READY</span></div>
                  <p>{type}</p>
                  <small>{meta}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="home-section">
            <div className="section-heading">
              <div><h2>Templates for you</h2><p>Photo-rich starting points for your next idea.</p></div>
              <button className="view-all" type="button" onClick={() => { setCategory("All"); navigate("Templates"); }}>See all →</button>
            </div>
            <div className="home-card-strip">{templates.slice(0, 6).map(renderHomeTemplateCard)}</div>
          </section>

          <section className="home-section">
            <div className="section-heading">
              <div><h2>Browse template categories</h2><p>Jump straight into the kind of design you need.</p></div>
            </div>
            <div className="home-category-grid">
              {categories.slice(1).map(type => {
                const item = templates.find(template => template.type === type);
                if (!item) return null;
                return (
                  <button
                    className="home-category-card"
                    key={type}
                    type="button"
                    onClick={() => { setCategory(type); navigate("Templates"); }}
                  >
                    <img src={`https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=420&h=180&q=78`} alt="" loading="lazy" />
                    <span><strong>{type}</strong><small>{templates.filter(template => template.type === type).length} design types</small></span>
                    <b aria-hidden="true">→</b>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="home-section">
            <div className="section-heading">
              <div><h2>Frequently used</h2><p>Quickly start with a popular canvas size.</p></div>
            </div>
            <div className="home-format-strip">
              {[searchFormats[0], searchFormats[8], searchFormats[12], searchFormats[1], searchFormats[10], searchFormats[14]].map(format => (
                <button className="home-format-card" key={format.title} type="button" onClick={() => createProject(format.title, format.templateTitle)}>
                  <span><AppIcon icon={format.icon} image={templates.find(template => template.title === format.templateTitle)?.image} /></span><strong>{format.title}</strong><small>{format.size}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="home-section">
            <div className="section-heading">
              <div><h2>Popular on PIXORA</h2><p>Fresh ideas picked for the community.</p></div>
              <button className="view-all" type="button" onClick={() => { setCategory("All"); navigate("Templates"); }}>Browse templates →</button>
            </div>
            <div className="home-card-strip">{templates.slice(6, 12).map(renderHomeTemplateCard)}</div>
          </section>

          <section className="ai-banner">
            <div>
              <span className="ai-label"><AppIcon icon="✦" /> POWERED BY AI</span>
              <h2>Your imagination.<br />AI-powered creation.</h2>
              <p>Discover new possibilities with PIXORA AI Studio.</p>
              <button onClick={() => setActive("AI Studio")}>Explore AI Studio →</button>
            </div>
            <div className="ai-art"><AppIcon icon="✧" /></div>
          </section>

          <footer className="footer">© 2026 PIXORA. Create without limits.</footer>
            </>
          )}
        </div>
      </main>
      {authDialogOpen && <AuthDialog onClose={() => setAuthDialogOpen(false)} />}
    </div>
  );
}

export default App;


