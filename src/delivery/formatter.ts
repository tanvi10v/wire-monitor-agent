import { ScoredStory } from "../scoring/types.js";

export function formatSlackBrief(stories: ScoredStory[]): object {
  const now = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "short",
  });

  const blocks: object[] = [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: `Wire Brief - ${now} IST`,
      },
    },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `Top ${stories.length} stories scored by relevance, urgency & audience fit`,
        },
      ],
    },
    { type: "divider" },
  ];

  stories.forEach((story, i) => {
    const urgencyEmoji = story.urgencyScore >= 8 ? "🔴" : story.urgencyScore >= 5 ? "🟡" : "🟢";
    const scoreBar = "█".repeat(Math.round(story.overallScore)) + "░".repeat(10 - Math.round(story.overallScore));

    blocks.push(
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: [
            `*${i + 1}. ${story.title}*`,
            `${urgencyEmoji} Score: ${story.overallScore}/10  \`${scoreBar}\``,
            `_${story.summary}_`,
            `*Angle:* ${story.suggestedAngle}`,
            `Source: ${story.source} | ${story.category} | <${story.link}|Read full story>`,
          ].join("\n"),
        },
      },
      { type: "divider" }
    );
  });

  return { blocks };
}

export function formatWhatsAppBrief(stories: ScoredStory[]): string {
  const now = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "short",
  });

  const lines: string[] = [
    `*📰 Wire Brief — ${now} IST*`,
    `_Top ${stories.length} stories for your desk_`,
    "",
  ];

  stories.forEach((story, i) => {
    const urgencyEmoji = story.urgencyScore >= 8 ? "🔴" : story.urgencyScore >= 5 ? "🟡" : "🟢";

    lines.push(
      `*${i + 1}. ${story.title}* ${urgencyEmoji}`,
      `Score: ${story.overallScore}/10 | ${story.source}`,
      `📝 ${story.summary}`,
      `💡 _Angle: ${story.suggestedAngle}_`,
      `🔗 ${story.link}`,
      ""
    );
  });

  lines.push("_Sent by Wire Monitor Agent_");
  return lines.join("\n");
}
