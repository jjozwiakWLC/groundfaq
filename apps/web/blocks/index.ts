import type { Block } from "payload";

import { CtaBandBlock } from "./CtaBand";
import { FeatureGridBlock } from "./FeatureGrid";
import { HeroBlock } from "./Hero";
import { PricingBlock } from "./Pricing";
import { RichTextBlock } from "./RichText";
import { StepsBlock } from "./Steps";
import { TrustStripBlock } from "./TrustStrip";

export const sectionBlocks: Block[] = [
  HeroBlock,
  RichTextBlock,
  FeatureGridBlock,
  StepsBlock,
  PricingBlock,
  CtaBandBlock,
  TrustStripBlock,
];

export {
  CtaBandBlock,
  FeatureGridBlock,
  HeroBlock,
  PricingBlock,
  RichTextBlock,
  StepsBlock,
  TrustStripBlock,
};
