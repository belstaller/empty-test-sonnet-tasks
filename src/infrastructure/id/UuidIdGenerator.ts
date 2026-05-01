/**
 * Infrastructure: UuidIdGenerator
 *
 * Implements IIdGenerator using Node's built-in crypto.randomUUID().
 * No third-party dependency required in Node 18+.
 *
 * Layer: infrastructure
 */

import { randomUUID } from "crypto";
import type { IIdGenerator } from "@/application/ports/IIdGenerator";

export class UuidIdGenerator implements IIdGenerator {
  generate(): string {
    return randomUUID();
  }
}
