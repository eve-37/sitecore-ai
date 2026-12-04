import { cn } from '@/lib/utils';
import { serif } from '../shared/mandai-shared.util';

/** Footer headings: 20px below 992px, 16px from 992px, off-white bold serif. */
export const footerTitle = cn(
  serif,
  'm-0 text-[20px] font-bold leading-6 text-[#fef9f0] min-[992px]:text-base min-[992px]:leading-[21px]'
);
