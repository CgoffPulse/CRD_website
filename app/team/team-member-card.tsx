import Image from "next/image";
import type { TeamMember } from "./team-members";

export default function TeamMemberCard({ member }: { member: TeamMember }) {
  return (
    <div
      className={`flex flex-col items-start gap-8 md:gap-12 ${
        member.imageRight ? "md:flex-row-reverse" : "md:flex-row"
      }`}
    >
      <div className="w-full shrink-0 md:w-80">
        <Image
          alt={member.imageAlt}
          className="w-full rounded-sm object-cover"
          height={320}
          src={member.imageSrc}
          width={320}
        />
      </div>
      <div className="flex-1">
        <h2 className="mb-2 font-bold font-display text-2xl text-black md:text-3xl">
          {member.name}
        </h2>
        <p className="mb-6 font-semibold text-gray-700 text-lg">
          {member.role}
        </p>
        <div className="mb-6 space-y-1 text-gray-600 text-sm">
          <p>
            <a
              className="underline transition-colors hover:text-black"
              href={`mailto:${member.email}`}
            >
              {member.email}
            </a>
          </p>
          <p>
            <a
              className="underline transition-colors hover:text-black"
              href={`tel:${member.phoneTel}`}
            >
              {member.phoneDisplay}
            </a>
          </p>
        </div>
        <div className="flex max-w-none flex-col gap-3 text-base">
          {member.bioParagraphs.map((text) => {
            return (
              <p
                className="text-gray-700 leading-relaxed"
                key={`${member.name}-bio-${text.length}-${text.slice(0, 48)}`}
              >
                {text}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}
