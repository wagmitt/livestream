import {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
} from '@radix-ui/react-dialog';
import { motion } from 'framer-motion';
import { Dispatch, SetStateAction } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { Checkbox } from './ui/checkbox';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { setLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';

const KOFI_MODAL_TIMESTAMP = STORAGE_KEYS.MODAL_TIMESTAMP;

// const has24HoursPassed = (epochTime: number) => {
//   const now = Math.floor(Date.now());
//   return now - epochTime >= 86_400_000; // 86400 seconds in 24 hours
// };

export const showShouldModal = () => {
  return true;
  // const timestamp = getLocalStorage(KOFI_MODAL_TIMESTAMP, '0');
  // return has24HoursPassed(+timestamp);
};

export enum PostTransactionModalType {
  MINT,
  STAKE,
  WITHDRAW,
  UNSTAKE,
}

const TransactionModalImage = {
  [PostTransactionModalType.MINT]: {
    image: '/transaction-modal-mint.svg',
    style: 'w-[220px] h-[181px] sm:w-[240px] sm:h-[197px] md:w-[329px] md:h-[271px]',
  },
  [PostTransactionModalType.STAKE]: {
    image: '/transaction-modal-stake.svg',
    style: 'w-[220px] h-[161px] sm:w-[240px] sm:h-[176px] md:w-[329px] md:h-[241px]',
  },
  [PostTransactionModalType.WITHDRAW]: {
    image: '/transaction-modal-withdraw.svg',
    style: 'w-[220px] h-[161px] sm:w-[240px] sm:h-[176px] md:w-[329px] md:h-[241px]',
  },
  [PostTransactionModalType.UNSTAKE]: {
    image: '/transaction-modal-withdraw.svg',
    style: 'w-[220px] h-[194px] sm:w-[240px] sm:h-[212px] md:w-[329px] md:h-[291px]',
  },
};

const PostTransactionModalTitle = ({
  transactionType,
  value,
  token,
}: {
  transactionType: PostTransactionModalType;
  value: string;
  token: string;
}) => (
  <>
    {transactionType === PostTransactionModalType.MINT && (
      <p className="font-semibold text-[20px] sm:text-[24px] md:text-[32px] text-text-primary">
        Congratulations, you received{' '}
        <span className="text-text-tertiary">
          {value} {token}!
        </span>
      </p>
    )}
    {transactionType === PostTransactionModalType.STAKE && (
      <p className="font-semibold text-[20px] sm:text-[24px] md:text-[32px] text-text-primary">
        Congratulations, you received{' '}
        <span className="text-text-tertiary">
          {value} {token}!
        </span>
      </p>
    )}
    {transactionType === PostTransactionModalType.UNSTAKE && (
      <p className="font-semibold text-[20px] sm:text-[24px] md:text-[32px] text-text-primary">
        Your unstake request for{' '}
        <span className="text-text-tertiary">
          {value} {token}
        </span>{' '}
        was successfully sent
      </p>
    )}
    {transactionType === PostTransactionModalType.WITHDRAW && (
      <p className="font-semibold text-[20px] sm:text-[24px] md:text-[32px] text-text-primary">
        Your withdraw request for{' '}
        <span className="text-text-tertiary">
          {value} {token}
        </span>{' '}
        was successfully sent
      </p>
    )}
  </>
);

const PostTransactionModalDescription = ({
  transactionType,
}: {
  transactionType: PostTransactionModalType;
}) => {
  if (
    transactionType === PostTransactionModalType.WITHDRAW ||
    transactionType === PostTransactionModalType.UNSTAKE
  )
    return;

  return (
    <p className="text-[14px] sm:text-[16px] md:text-[20px] text-text-shallow">
      {transactionType === PostTransactionModalType.MINT &&
        'Join X and discord to stay updated with the latest news on Kofi'}
      {transactionType === PostTransactionModalType.STAKE &&
        'Join X and discord to stay updated with the latest news on Kofi'}
    </p>
  );
};

const PostTransactionModalCTA = ({
  transactionType,
}: {
  transactionType: PostTransactionModalType;
}) => {
  return (
    <div className="flex flex-col gap-4 items-start w-full">
      {transactionType === PostTransactionModalType.MINT && (
        <>
          <Link
            className="w-full flex items-center justify-center h-[36px] sm:h-[40px] md:h-[48px] bg-gradient-to-t from-[#76BA16] to-[#99CC53] hover:opacity-90 font-medium text-[12px] xs:text-xs md:text-sm rounded-full transition-all shadow-md"
            href="/explore/goblin-fi"
          >
            Go to Goblin-Fi
          </Link>
          <div className="flex gap-4 w-full">
            <Link
              className="flex-1 flex items-center justify-center h-[36px] sm:h-[40px] md:h-[48px] bg-gradient-to-t from-[#76BA16] to-[#99CC53] hover:opacity-90 font-medium text-[12px] xs:text-xs md:text-sm rounded-full transition-all shadow-md"
              href="https://x.com/kofi_finance"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/x-icon.svg"
                alt="X"
                width={14}
                height={14}
                className="mr-1 sm:mr-1 md:mr-2 sm:w-[16px] sm:h-[16px] md:w-[20px] md:h-[20px]"
              />
              X
            </Link>
            <Link
              className="flex-1 flex items-center justify-center h-[36px] sm:h-[40px] md:h-[48px] bg-gradient-to-t from-[#76BA16] to-[#99CC53] hover:opacity-90 font-medium text-[12px] xs:text-xs md:text-sm rounded-full transition-all shadow-md"
              href="https://discord.kofi.finance"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/discord-icon.svg"
                alt="Discord"
                width={14}
                height={14}
                className="mr-1 sm:mr-1 md:mr-2 sm:w-[16px] sm:h-[16px] md:w-[20px] md:h-[20px]"
              />
              Discord
            </Link>
          </div>
        </>
      )}
      {transactionType === PostTransactionModalType.STAKE && (
        <>
          <Link
            className="w-full flex items-center justify-center h-[36px] sm:h-[40px] md:h-[48px] bg-gradient-to-t from-[#76BA16] to-[#99CC53] hover:opacity-90 font-medium text-xs xs:text-xs md:text-sm rounded-full transition-all shadow-md"
            href="/explore/goblin-fi"
          >
            Go to Goblin-Fi
          </Link>
          <div className="flex gap-4 w-full">
            <Link
              className="flex-1 flex items-center justify-center h-[36px] sm:h-[40px] md:h-[48px] bg-gradient-to-t from-[#76BA16] to-[#99CC53] hover:opacity-90 font-medium text-xs xs:text-xs md:text-sm rounded-full transition-all shadow-md"
              href="https://x.com/kofi_finance"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/x-icon.svg"
                alt="X"
                width={14}
                height={14}
                className="mr-1 sm:mr-1 md:mr-2 sm:w-[16px] sm:h-[16px] md:w-[20px] md:h-[20px]"
              />
              X
            </Link>
            <Link
              className="flex-1 flex items-center justify-center h-[36px] sm:h-[40px] md:h-[48px] bg-gradient-to-t from-[#76BA16] to-[#99CC53] hover:opacity-90 font-medium text-xs xs:text-xs md:text-sm rounded-full transition-all shadow-md"
              href="https://discord.kofi.finance"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/discord-icon.svg"
                alt="Discord"
                width={14}
                height={14}
                className="mr-1 sm:mr-1 md:mr-2 sm:w-[16px] sm:h-[16px] md:w-[20px] md:h-[20px]"
              />
              Discord
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

const PostTransactionModal = ({
  open,
  setOpen,
  transactionType,
  value,
  token,
}: {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  transactionType: PostTransactionModalType;
  value: string;
  token: string;
}) => {
  const handleClose = () => {
    setLocalStorage(KOFI_MODAL_TIMESTAMP, String(Date.now()));
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild />
      <DialogPortal>
        <DialogOverlay className="bg-black/50 fixed inset-0 backdrop-blur-sm z-[98]" />
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed top-0 left-0 flex w-full h-full items-center justify-center z-[99] p-4"
        >
          <DialogContent className="relative bg-background-primary shadow-2xl rounded-sm border-[0.5px] border-border-alpha-light flex flex-col md:flex-row max-w-[846px] max-h-[90vh] overflow-auto">
            <VisuallyHidden>
              <DialogTitle />
            </VisuallyHidden>
            <div className="absolute top-3 right-3 z-10">
              <X
                className="h-5 w-5 cursor-pointer hover:opacity-70 transition-opacity"
                stroke="hsla(152, 8%, 64%, 1)"
                onClick={() => setOpen(false)}
              />
            </div>

            <div className="relative rounded-t-[8px] md:rounded-t-none md:rounded-l-[8px] overflow-hidden bg-background-tertiary flex flex-col gap-1 items-center justify-center w-full md:w-[435px] py-6 sm:py-8 md:py-0">
              <div className={cn('relative', TransactionModalImage[transactionType].style)}>
                <Image
                  src={TransactionModalImage[transactionType].image}
                  alt="Transaction Image"
                  fill
                />
              </div>
              {/* {transactionType !== PostTransactionModalType.WITHDRAW && (
                <p className="font-semibold text-[14px] sm:text-[16px] md:text-[18px] text-text-dark text-center mt-2 sm:mt-3 md:mt-4">
                  YOU HAVE EARNED <br />
                  <span className="font-black text-[28px] sm:text-[36px] md:text-[44px] bg-earn-gradient bg-clip-text text-transparent">
                    500 Kofi Points
                  </span>
                </p>
              )} */}
            </div>
            <div className="flex flex-col py-4 px-3 sm:py-6 sm:px-4 md:py-8 md:px-6 gap-3 sm:gap-4 md:gap-5 w-full md:w-[411px]">
              <PostTransactionModalTitle
                transactionType={transactionType}
                value={value}
                token={token}
              />
              <PostTransactionModalDescription transactionType={transactionType} />

              <div className="flex flex-col gap-4 sm:gap-6 md:gap-8 mt-1 sm:mt-2">
                <PostTransactionModalCTA transactionType={transactionType} />
                <div className="flex gap-2 items-center">
                  <Checkbox
                    className="border-border-checkbox h-3 w-3 sm:h-4 sm:w-4"
                    id="c1"
                    onClick={handleClose}
                  />
                  <label
                    className="text-[10px] xs:text-xs md:text-sm text-text-secondary"
                    htmlFor="c1"
                  >
                    Don&apos;t show this again
                  </label>
                </div>
              </div>
            </div>
          </DialogContent>
        </motion.div>
      </DialogPortal>
    </Dialog>
  );
};

export default PostTransactionModal;
