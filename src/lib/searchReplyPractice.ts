export type SearchPracticeQuery = 'كام' | 'كاميرا';
export type SearchPracticeView =
  | { phase: 'idle' }
  | { phase: 'loading' | 'success' | 'error'; query: SearchPracticeQuery };

type SearchPracticeRequest = { id: number; query: SearchPracticeQuery; delivered: boolean };
type SearchPracticeState = {
  latestId: number;
  query: SearchPracticeQuery | '';
  requests: SearchPracticeRequest[];
  guarded: SearchPracticeView;
  unguarded: SearchPracticeView;
  notice: string;
};

export type SearchPracticeAction =
  | { type: 'search'; query: SearchPracticeQuery }
  | { type: 'deliver'; id: number; outcome: 'success' | 'error' }
  | { type: 'clear' | 'reset' };

export const initialSearchPractice: SearchPracticeState = {
  latestId: 0,
  query: '',
  requests: [],
  guarded: { phase: 'idle' },
  unguarded: { phase: 'idle' },
  notice: 'لسّه ما أرسلت أي طلب.',
};

export function searchPracticeReducer(state: SearchPracticeState, action: SearchPracticeAction): SearchPracticeState {
  switch (action.type) {
    case 'reset':
      return initialSearchPractice;
    case 'search': {
      if (state.query === action.query) return state;
      const latestId = state.latestId + 1;
      const loading = { phase: 'loading', query: action.query } as const;
      return {
        ...state,
        latestId,
        query: action.query,
        requests: [...state.requests, { id: latestId, query: action.query, delivered: false }],
        guarded: loading,
        unguarded: loading,
        notice: `أُرسل الطلب ${latestId} لعبارة «${action.query}».`,
      };
    }
    case 'clear':
      if (!state.query) return state;
      return {
        ...state,
        latestId: state.latestId + 1,
        query: '',
        guarded: { phase: 'idle' },
        unguarded: { phase: 'idle' },
        notice: 'انمسح البحث. أي طلب كان بانتظار الرد ما عاد يملك حالة النتائج.',
      };
    case 'deliver': {
      const request = state.requests.find(({ id }) => id === action.id);
      if (!request || request.delivered) return state;
      const accepted = request.id === state.latestId;
      const next = { phase: action.outcome, query: request.query };
      return {
        ...state,
        requests: state.requests.map((row) => row.id === request.id ? { ...row, delivered: true } : row),
        unguarded: next,
        guarded: accepted ? next : state.guarded,
        notice: accepted
          ? `الطلب ${request.id} هو الأحدث، فحدّث الحالتين.`
          : `وصل رد الطلب ${request.id}. النسخة المُراجِعة تجاهلته لأنه لم يعد يملك الحالة.`,
      };
    }
  }
}
