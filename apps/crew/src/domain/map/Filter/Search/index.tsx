import { useStationKeywordParams } from '@hook/queryString/custom';
import { SearchField } from '@sopt-makers/ui';
import { useRef } from 'react';
import { styled } from 'stitches.config';

interface SearchProps {
  draft: string | undefined;
  onDraftChange: (draft: string | undefined) => void;
}

function Search({ draft, onDraftChange }: SearchProps) {
  const { value: station, setValue: setStationKeyword, deleteKey } = useStationKeywordParams();
  const inputValue = draft ?? station ?? '';
  const isClearButtonTarget = useRef(false);

  return (
    <SSearchField
      placeholder='주변 지하철역을 검색해 보세요'
      value={inputValue}
      onBlurCapture={(event) => {
        const target = event.relatedTarget;
        isClearButtonTarget.current =
          target instanceof HTMLButtonElement &&
          target.type === 'reset' &&
          target.parentElement === event.currentTarget.parentElement;
      }}
      onChange={(e) => {
        onDraftChange(e.target.value);
        if (!e.target.value) deleteKey();
      }}
      onSubmit={() => {
        setStationKeyword(inputValue.trim());
        onDraftChange(undefined);
      }}
      onReset={() => {
        if (!isClearButtonTarget.current) return;
        onDraftChange(undefined);
        deleteKey();
      }}
    />
  );
}

const SSearchField = styled(SearchField, {
  'width': '335px',
  'display': 'flex',
  'padding': '$11 $16',
  'alignItems': 'center',
  'borderRadius': '10px',
  'background': '$gray800',

  '@mobile': {
    width: '100%',
    marginTop: '$28',
  },
});

export default Search;
