import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: 'What is Kofi?',
    answer:
      'Kofi is a decentralized finance platform that allows you to earn yield on your APT tokens through liquid staking.',
  },
  {
    question: 'How does Kofi work?',
    answer:
      'Kofi works by allowing users to stake their APT tokens and receive kAPT tokens in return. These kAPT tokens can then be staked to receive stkAPT, which earns yield from the network.',
  },
  {
    question: 'How can I get kAPT?',
    answer:
      'You can get kAPT by depositing APT tokens into the Kofi protocol. The exchange rate is always 1:1, meaning 1 APT = 1 kAPT.',
  },
  {
    question: 'How can I get stkAPT?',
    answer:
      "You can get stkAPT by staking your kAPT tokens. This can be done directly when depositing APT by enabling the 'Mint & Stake to stkAPT' option, or by staking existing kAPT tokens.",
  },
  {
    question: 'How can I use kAPT?',
    answer:
      'kAPT can be used in various DeFi applications within the Kofi ecosystem. You can stake it to earn yield, provide liquidity, or use it as collateral in lending protocols.',
  },
  {
    question: 'How can I use stkAPT?',
    answer:
      'stkAPT can be used in partner DeFi protocols to earn additional yield and rewards. It automatically earns staking rewards just by holding it.',
  },
  {
    question: 'What fee is applied by Kofi?',
    answer:
      'Kofi charges 1 epoch worth of APT rewards for minting kAPT. The protocol only takes a small percentage of the staking rewards to maintain the platform.',
  },
  {
    question: 'Do I still get rewards after I withdraw?',
    answer:
      'No, once you withdraw your tokens, you will no longer receive staking rewards. Rewards are only earned while your tokens are staked in the protocol.',
  },
];

export default function FAQSection() {
  return (
    <div className="container mx-auto pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-[400px,1fr] gap-8 lg:gap-16">
        <div>
          <h2 className="text-4xl font-semibold text-text-primary mb-4">FAQs</h2>
          <p className="text-text-secondary">
            Discover quick and comprehensive answers to common questions about our platform,
            services, and features.
          </p>
        </div>
        <div>
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-[0.5px] border-border-alpha-strong bg-background-secondary rounded-2xl overflow-hidden"
              >
                <AccordionTrigger className="text-text-primary hover:no-underline px-6 py-6 text-base">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-text-secondary px-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
