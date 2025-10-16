import { addMinutes } from 'date-fns';

export interface MeetingProposalInput {
  accountTimezone: string;
  attendees: string[];
  durationMinutes: number;
  startWindow: Date;
  endWindow: Date;
}

export interface MeetingProposal {
  startsAt: Date;
  endsAt: Date;
}

export function proposeMeetingSlots(input: MeetingProposalInput): MeetingProposal[] {
  const slots: MeetingProposal[] = [];
  let current = new Date(input.startWindow);

  while (current < input.endWindow && slots.length < 3) {
    const endsAt = addMinutes(current, input.durationMinutes);
    slots.push({ startsAt: new Date(current), endsAt });
    current = addMinutes(current, input.durationMinutes + 30);
  }

  return slots;
}
