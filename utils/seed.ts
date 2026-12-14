import type { Mission } from './missions'
import { buildMission } from './missions'

export const WELCOME_MISSION_ID = 'm_Welcome1'

export interface GlobalPin {
  id: string
  title: string
  by: string
  place: string
  icon: string
  lat: number
  lng: number
}

export function welcomeMission(): Mission {
  const mission = buildMission(
    {
      title: 'Welcome to Quest Drop',
      from: 'questdrop',
      to: 'Player One',
      quests: [
        { title: 'Grab a coffee', icon: '🍴', lat: 25.7743, lng: -80.1937, place: 'Downtown Miami' },
        { title: 'Pick up a surprise gift', icon: '🎁', lat: 25.7907, lng: -80.13, place: 'Miami Beach' },
        { title: 'Catch a movie', icon: '🎬', lat: 25.7617, lng: -80.2, place: 'Brickell' }
      ]
    },
    WELCOME_MISSION_ID,
    0
  )
  if (!mission) throw new Error('Invalid welcome mission')
  return mission
}

export const GLOBAL_PINS: GlobalPin[] = [
  { id: 'g1', title: 'Buy flowers', by: 'sunnyside', place: 'Covent Garden, London', icon: '🎁', lat: 51.5129, lng: -0.1243 },
  { id: 'g2', title: 'Pick up croissants', by: 'mintjelly', place: 'Le Marais, Paris', icon: '🍴', lat: 48.8566, lng: 2.3622 },
  { id: 'g3', title: 'Bring bagels', by: 'nightowl', place: 'Lower East Side, New York', icon: '🍴', lat: 40.7157, lng: -73.9863 },
  { id: 'g4', title: 'Find something cute', by: 'orbitkid', place: 'Shibuya, Tokyo', icon: '🛍️', lat: 35.6595, lng: 139.7005 },
  { id: 'g5', title: 'Take me to the cinema', by: 'pixelfox', place: 'Gràcia, Barcelona', icon: '🎬', lat: 41.4036, lng: 2.1561 },
  { id: 'g6', title: 'Send 20 bucks', by: 'quietriver', place: 'Silver Lake, Los Angeles', icon: '💵', lat: 34.0869, lng: -118.2702 },
  { id: 'g7', title: 'Go shopping', by: 'lunaberry', place: 'Palermo, Buenos Aires', icon: '🛍️', lat: -34.5889, lng: -58.4306 },
  { id: 'g8', title: 'Dinner date', by: 'copperfox', place: 'Bondi, Sydney', icon: '🍴', lat: -33.8915, lng: 151.2767 },
  { id: 'g9', title: 'Pick me up', by: 'tidewalker', place: 'Condesa, Mexico City', icon: '🚗', lat: 19.4118, lng: -99.1731 },
  { id: 'g10', title: 'Surprise at home', by: 'velvetmoth', place: 'Kreuzberg, Berlin', icon: '🏠', lat: 52.4996, lng: 13.4036 },
  { id: 'g11', title: 'Sunset ferry ride', by: 'harborlight', place: 'Kadıköy, Istanbul', icon: '❤️', lat: 40.9903, lng: 29.0275 },
  { id: 'g12', title: 'Cape Town brunch', by: 'sagebrush', place: 'Sea Point, Cape Town', icon: '🍴', lat: -33.9161, lng: 18.3841 },
  { id: 'g13', title: 'Snack run', by: 'pepperjay', place: 'Hongdae, Seoul', icon: '🍴', lat: 37.5563, lng: 126.9236 },
  { id: 'g14', title: 'Bring me flowers', by: 'maplesyrup', place: 'Plateau, Montréal', icon: '🎁', lat: 45.5236, lng: -73.5822 }
]
