import { IconSwitchVertical } from '@sopt-makers/icons';
import { SelectV2 } from '@sopt-makers/ui';
import { styled } from 'stitches.config';

import type { Option } from './constant';

interface OrderFilterProps {
  value?: Option;
  options: Option[];
  onChange: (value: string) => void;
}

const OrderFilter = ({ value, options, onChange }: OrderFilterProps) => {
  return (
    <SelectV2.Root type='text' onChange={(val) => onChange(val as string)} defaultValue={value}>
      <SelectV2.Trigger>
        <StyledTriggerContent icon={<StyledIconSwitchVertical />} />
      </SelectV2.Trigger>
      <StyledMenu>
        {options.map((option) => (
          <SelectV2.MenuItem key={option.value} option={option} />
        ))}
      </StyledMenu>
    </SelectV2.Root>
  );
};

//TODO: mds 2.0 PR 머지되면 적용
const StyledMenu = styled(SelectV2.Menu, {
  '&&': {
    width: '120px',
    minWidth: '120px',
  },
});

const StyledIconSwitchVertical = styled(IconSwitchVertical, {
  width: '20px',
  height: '20px',
  color: '$gray300',
});

const StyledTriggerContent = styled(SelectV2.TriggerContent, {
  '&&': {
    width: '120px',
    minWidth: '120px',
  },
  // TODO: mds 수정 혹은 디자인 상의 필요..
  'background': 'transparent !important',
  'color': '$gray300 !important',
});

export default OrderFilter;
