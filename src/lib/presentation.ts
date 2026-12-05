import type { Model } from './schema';
import { providerName } from './providers';
export const tasks: Record<string, string> = {
  'text_style_control/overall': 'General writing', 'text_style_control/coding': 'Coding',
  'webdev/overall': 'Web development', 'document/overall': 'Documents', 'search/overall': 'Search',
  'text_to_video/overall': 'Text to video', 'image_to_video/overall': 'Image to video',
  'video_edit/overall': 'Video editing', 'text_to_image/overall': 'Image generation', 'agent/overall': 'Agent tasks',
};
export const roles: Record<string, string[]> = {
  Beginner: ['text_style_control/overall','search/overall'],
  'Video editor': ['video_edit/overall','text_to_video/overall','image_to_video/overall'],
  'Product manager': ['document/overall','search/overall'],
  'Software engineer': ['text_style_control/coding','webdev/overall'],
  'Forward-deployed engineer': ['agent/overall','webdev/overall'],
  Designer: ['text_to_image/overall','image_to_video/overall'],
};
const names: Record<string,string> = {gpt:'GPT',ai:'AI',glm:'GLM',fde:'FDE'};
export const displayName = (value: string) => (value.replace(/([a-z])([A-Z])/g, '$1 $2').match(/\d+(?:[.-]\d+)+|[^\s_\-/]+/g)??[]).map(word => (names[word.toLowerCase()] ?? word.charAt(0).toUpperCase() + word.slice(1))).join(' ');
export const score = (value: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: Math.abs(value) < 1 ? 3 : 1 }).format(value);
export const count = (value: number) => new Intl.NumberFormat('en-US').format(value);
export const date = (value: string) => new Intl.DateTimeFormat('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value));
export const searchable = (model: Model) => [model.name,model.id,model.organization,providerName(model.organization),displayName(model.name)].join(' ').toLowerCase();
