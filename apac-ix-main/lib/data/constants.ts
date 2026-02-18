// Static data constants for UI components and forms
// NOTE: Reference data like languages, industries, and regions are now fetched dynamically from API.
// These constants are for UI-specific data that doesn't change based on backend configuration.
// REMOVED: industrySectors, countries, languages - now fetched from API endpoints:
// - Languages: referenceDataApi.getLanguages()
// - Industries: referenceDataApi.getIndustries() / getEmploymentIndustries()
// - Regions/Countries: referenceDataApi.getRegions()

// REMOVED: technologies - skills are now fetched from API via referenceDataApi.getAllSkills()

// Calendar months for date fields
export const monthOptions = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

// Years of experience (0-50+)
export const yearsExperienceOptions = [
  ...Array.from({ length: 50 }, (_, i) => i.toString()),
  '50+',
] as const;

// Geographic regions for collaboration focus (more detailed than countries)
export const geographicRegions = [
  'Australia',
  'China',
  'Hong Kong',
  'Singapore',
  'Japan',
  'South Korea',
  'Southeast Asia',
  'India',
  'Indonesia',
  'Malaysia',
  'Thailand',
  'Vietnam',
  'Philippines',
  'New Zealand',
  'Pacific Islands',
  'North America',
  'United States',
  'Canada',
  'Europe',
  'United Kingdom',
  'Germany',
  'France',
  'Middle East',
  'Africa',
  'South America',
  'Global/Worldwide',
] as const;

// Collaboration types for availability
export const collaborationTypes = [
  'Joint Ventures',
  'Strategic Partnerships',
  'Knowledge Exchange',
  'Mentoring',
  'Investment Discussions',
  'Market Entry Support',
  'Technical Consulting',
  'Research Collaboration',
  'Product Development',
  'Technology Transfer',
  'Business Development',
  'Supply Chain Partnerships',
] as const;

// Time commitment options for availability
export const timeCommitmentOptions = [
  '1-2 hours per week',
  '3-5 hours per week',
  '6-10 hours per week',
  'Part-time (20+ hours/week)',
  'Full-time involvement',
  'Project-based (flexible)',
  'One-time consultation',
  'Quarterly meetings',
  'Monthly meetings',
  'As needed',
] as const;

// Meeting times options for availability
export const meetingTimesOptions = [
  'Early Morning (6-9 AM)',
  'Morning (9 AM-12 PM)',
  'Afternoon (12-5 PM)',
  'Evening (5-8 PM)',
  'Late Evening (8-11 PM)',
  'Weekends',
  'Flexible/Any time',
  'Business hours only',
  'Outside business hours',
] as const;

// Response time options for availability
export const responseTimeOptions = [
  'Within a few hours',
  'Within 24 hours',
  '1-2 business days',
  '3-5 business days',
  'Within a week',
  '1-2 weeks',
  'Monthly',
  'As per project timeline',
] as const;

// Type exports for TypeScript
// REMOVED: IndustrySector, Country, Language - now use API response data as string[]
// REMOVED: Technology type - use API response data
export type Month = (typeof monthOptions)[number];
export type YearsExperience = (typeof yearsExperienceOptions)[number];
export type GeographicRegion = (typeof geographicRegions)[number];
export type CollaborationType = (typeof collaborationTypes)[number];
export type TimeCommitment = (typeof timeCommitmentOptions)[number];
export type MeetingTime = (typeof meetingTimesOptions)[number];
export type ResponseTime = (typeof responseTimeOptions)[number];
