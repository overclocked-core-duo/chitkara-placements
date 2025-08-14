'use server';

import { fetchAndParseSheet } from '@/lib/sheets';
import { generatePlacementInsights } from '@/ai/flows/placement-data-insights';
import { PlacementRecord } from '@/lib/types';

export async function fetchPlacementData() {
  try {
    const { data, error } = await fetchAndParseSheet();
    
    if (error) {
      console.error('Server action: Error from fetchAndParseSheet:', error);
      return { error };
    }
    
    return { data, timestamp: new Date().toISOString() };
  } catch (error) {
    console.error('Server action: Caught error:', error);
    return { error: 'Failed to process placement data.' };
  }
}

export async function getAIInsights(data: PlacementRecord[]) {
  if (!data || data.length === 0) {
    return { error: 'No data provided to generate insights.' };
  }

  try {
    const insights = await generatePlacementInsights({
      placementData: JSON.stringify(data),
    });
    return { insights: insights.insights };
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return { error: 'Failed to generate AI insights. Please try again later.' };
  }
}
