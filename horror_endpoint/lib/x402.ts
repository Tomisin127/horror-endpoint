import { x402ResourceServer } from "@x402/next"
import { HTTPFacilitatorClient } from "@x402/core/http"
import { ExactEvmScheme } from "@x402/evm/exact/server"
import { builderCodeResourceServerExtension } from "@x402/extensions/builder-code"
import { bazaarResourceServerExtension } from "@x402/extensions/bazaar"

/**
 * Base mainnet network id (CAIP-2).
 * USDC payments settle here through the Coinbase CDP facilitator.
 */
export const BASE_MAINNET = "eip155:8453" as const

/**
 * The wallet that receives the USDC for each purchase.
 * Read from the environment — never hardcoded.
 */
export const PAY_TO_ADDRESS = (process.env.PAY_TO_ADDRESS ||
  "0x0000000000000000000000000000000000000000") as `0x${string}`

/**
 * ERC-8021 Builder Code (app code "a") attributed on every settlement.
 * Read from the environment, defaulting to a replaceable placeholder.
 */
export const BUILDER_CODE = process.env.BUILDER_CODE || "bc_placeholder"

/**
 * Price per request, expressed in USD. The CDP facilitator resolves "$" prices
 * to USDC on Base mainnet.
 */
export const PRICE = "$0.25" as const

/**
 * PayAI facilitator endpoint used to verify and settle x402 payments.
 */
const facilitatorClient = new HTTPFacilitatorClient({
  url: "https://facilitator.payai.network",
})

/**
 * Shared x402 resource server:
 * - settles "exact" EVM payments on Base mainnet,
 * - attributes payments to the Builder Code (ERC-8021),
 * - declares Bazaar discovery metadata so agents can find the endpoint.
 */
export const resourceServer = new x402ResourceServer(facilitatorClient)
  .register(BASE_MAINNET, new ExactEvmScheme())
  .registerExtension(builderCodeResourceServerExtension)
  .registerExtension(bazaarResourceServerExtension)
