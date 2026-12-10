import {
  renderClient as command,
  type AcceptReturnRequestParams,
  type DeclineReturnRequestParams,
  type GetReturnRequestsParams,
} from '@final-commerce/command-frame';
import { jsonCommand } from './jsonCommand';
import { JsonCommandList } from './JsonCommandList';

interface ReturnRequestsSectionProps {
  isInIframe: boolean;
}

// Shoppers ask to send items of an online order back from My Account; the store answers each request once.
// All three are answered by the server, so they need a connection.
const COMMANDS = [
  jsonCommand<GetReturnRequestsParams>({
    key: 'getReturnRequests',
    title: 'Get Return Requests',
    description:
      'Lists return requests, newest first. status is requested, accepted or declined; send {} for all of them. Needs a connection.',
    sample: { status: 'requested' },
    call: command.getReturnRequests,
  }),
  jsonCommand<AcceptReturnRequestParams>({
    key: 'acceptReturnRequest',
    title: 'Accept Return Request',
    description:
      'Accepts a request that is still requested and emails the shopper. It does not refund anything: refund the order as usual once the items are back.',
    sample: { id: 'RETURN_REQUEST_ID' },
    call: command.acceptReturnRequest,
  }),
  jsonCommand<DeclineReturnRequestParams>({
    key: 'declineReturnRequest',
    title: 'Decline Return Request',
    description: 'Declines a request that is still requested. The optional reason is shown to the shopper.',
    sample: { id: 'RETURN_REQUEST_ID', reason: 'Past the 30 day return window' },
    call: command.declineReturnRequest,
  }),
];

export function ReturnRequestsSection({ isInIframe }: ReturnRequestsSectionProps) {
  return <JsonCommandList isInIframe={isInIframe} commands={COMMANDS} />;
}
