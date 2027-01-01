export type SearchPracticeQuery = 'كام' | 'كاميرا';
export type SearchPracticeView =
  | { phase: 'idle' }
  | { phase: 'loading' | 'success' | 'empty' | 'error'; query: SearchPracticeQuery };

export type SearchPracticeOutcome = 'success' | 'empty' | 'error';
type DeliverySnapshot = {
  currentRequestId: number | null;
  currentQuery: SearchPracticeQuery | '';
  guarded: SearchPracticeView;
  unguarded: SearchPracticeView;
};
type SearchPracticeRequest = { id: number; query: SearchPracticeQuery; outcome: SearchPracticeOutcome | null; arrivalOrder: number | null; appliedWhenDelivered: boolean | null; deliverySnapshot: DeliverySnapshot | null };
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
  | { type: 'deliver'; id: number; outcome: SearchPracticeOutcome }
  | { type: 'clear' | 'reset' | 'retry' };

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
    case 'search':
    case 'retry': {
      if (action.type === 'retry' && state.guarded.phase !== 'error') return state;
      const query = action.type === 'search' ? action.query : state.query;
      if (!query || (action.type === 'search' && state.query === query)) return state;
      const latestId = state.latestId + 1;
      const loading = { phase: 'loading', query } as const;
      return {
        ...state,
        latestId,
        query,
        requests: [...state.requests, { id: latestId, query, outcome: null, arrivalOrder: null, appliedWhenDelivered: null, deliverySnapshot: null }],
        guarded: loading,
        unguarded: loading,
        notice: action.type === 'retry'
          ? `أُرسل الطلب ${latestId} كإعادة محاولة جديدة لعبارة «${query}»، والرد السابق محفوظ كسجل.`
          : `أُرسل الطلب ${latestId} لعبارة «${query}».`,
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
      if (!request || request.outcome) return state;
      const accepted = request.id === state.latestId;
      const arrivalOrder = state.requests.filter(row => row.outcome !== null).length + 1;
      const next = { phase: action.outcome, query: request.query };
      const guarded = accepted ? next : state.guarded;
      // Capture the actual immutable reducer views at this delivery. Later
      // searches, clears and deliveries must not reinterpret an old outcome.
      const deliverySnapshot: DeliverySnapshot = {
        currentRequestId: state.query ? state.latestId : null,
        currentQuery: state.query,
        guarded,
        unguarded: next,
      };
      const reply = action.outcome === 'success' ? 'نجاح' : action.outcome === 'empty' ? 'نجاح بلا نتائج' : 'خطأ';
      return {
        ...state,
        requests: state.requests.map((row) => row.id === request.id ? { ...row, outcome: action.outcome, arrivalOrder, appliedWhenDelivered: accepted, deliverySnapshot } : row),
        unguarded: next,
        guarded,
        notice: accepted
          ? `وصل ردّ ${reply} للطلب ${request.id}، وهو الأحدث، فحدّث الحالتين.`
          : `وصل ردّ ${reply} للطلب ${request.id}. النسخة اللي بتفحص رقم الطلب تجاهلته لأنه لم يعد الأحدث.`,
      };
    }
  }
}
