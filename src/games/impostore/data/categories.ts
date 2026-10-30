import { Category } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'everyday',
    name: 'Classici e quotidianità',
    emoji: '🏠',
    description: 'Oggetti di casa, abitudini quotidiane, piccole manie e vita di tutti i giorni.',
  },
  {
    id: 'food',
    name: 'Cibo e bevande',
    emoji: '🍕',
    description: 'Piatti tipici italiani, street food, drink, cibi da fuorisede e delizie.',
  },
  {
    id: 'pop',
    name: 'Cinema, serie e TV',
    emoji: '🎬',
    description: 'Film cult, serie famose, celebrità, cartoni animati e icone pop.',
  },
  {
    id: 'internet',
    name: 'Meme e Internet',
    emoji: '🧠',
    description: 'Meme virali, slang del web, social e tormentoni digitali.',
  },
  {
    id: 'trash',
    name: 'Trash italiano',
    emoji: '📺',
    description: 'Momenti storici della TV italiana, reality, gossip e perle trash.',
  },
  {
    id: 'nightlife',
    name: 'Serate e feste',
    emoji: '🍻',
    description: 'Notti brave, cocktail, post-sbornia, figuracce storiche ed eventi memorabili.',
  },
  {
    id: 'adult',
    name: 'Hot e doppi sensi',
    emoji: '🌶️',
    description: 'Situazioni piccanti, allusioni maliziose, intimità e risate senza filtri.',
  },
  {
    id: 'relationships',
    name: 'Amore e relazioni',
    emoji: '💔',
    description: 'Ex molesti, appuntamenti disastrosi, flirt cringe e dinamiche di coppia.',
  },
  {
    id: 'absurd',
    name: 'Assurdità',
    emoji: '🛸',
    description: 'Cose improbabili, paradossi comici, teorie bislacche e follie pure.',
  },
  {
    id: 'travel',
    name: 'Luoghi e viaggi',
    emoji: '✈️',
    description: 'Vacanze, città del mondo, valigie, mezzi di trasporto e avventure.',
  },
  {
    id: 'sbandati',
    name: 'Gli Sbandati',
    emoji: '🔥',
    description: 'Serate sfrenate, alcol, fumo, sesso, trash, risse verbali e situazioni borderline.',
  },
];

export const QUESTION_CATEGORIES = DEFAULT_CATEGORIES.filter((c) => c.id !== 'sbandati');

