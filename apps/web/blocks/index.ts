import type { Block } from "payload";

import { CtaBandBlock } from "./CtaBand";
import { FeatureGridBlock } from "./FeatureGrid";
import { FreemiumCalloutBlock } from "./FreemiumCallout";
import { HeroBlock } from "./Hero";
import { PricingBlock } from "./Pricing";
import { ProofPanelBlock } from "./ProofPanel";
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
  ProofPanelBlock,
  FreemiumCalloutBlock,
];

export {
  CtaBandBlock,
  FeatureGridBlock,
  FreemiumCalloutBlock,
  HeroBlock,
  PricingBlock,
  ProofPanelBlock,
  RichTextBlock,
  StepsBlock,
  TrustStripBlock,
};
