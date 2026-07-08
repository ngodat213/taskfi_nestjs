import { CustomDecorator, SetMetadata } from '@nestjs/common';

export const CHECK_POLICIES_KEY = 'check_policy';

export interface IPolicyHandler {
  handle(ability: unknown): boolean;
}

export type PolicyHandlerCallback = (ability: unknown) => boolean;

export type PolicyHandler = IPolicyHandler | PolicyHandlerCallback;

export const CheckPolicies = (
  ...handlers: PolicyHandler[]
): CustomDecorator<string> => SetMetadata(CHECK_POLICIES_KEY, handlers);
