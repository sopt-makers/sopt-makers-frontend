import { fontsObject } from '@sopt-makers/fonts';
import { useRouter } from 'next/router';
import { styled } from 'stitches.config';

const FilterResetButton = ({ onReset }: { onReset: () => void }) => {
  const router = useRouter();

  const handleFilterRefresh = () => {
    const query = { ...router.query };
    delete query.stationKeyword;
    delete query.categories;
    delete query.page;
    onReset();
    void router.replace({ pathname: router.pathname, query }, undefined, { shallow: true });
  };

  return <RefreshButton onClick={handleFilterRefresh}>초기화</RefreshButton>;
};

export default FilterResetButton;

const RefreshButton = styled('button', {
  ...fontsObject.LABEL_2_16_SB,
  color: '$success',
});
