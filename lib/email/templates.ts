type TemplateResult = {
  subject: string;
  html: string;
};

function withEmailImageStyles(html: string) {
  if (!html) {
    return "";
  }

  const imageRules =
    "max-width:100% !important;height:auto !important;max-height:320px !important;object-fit:contain;display:block;margin:12px auto;";

  return html.replace(/<img\b([^>]*)>/gi, (match, attrs) => {
    const styleMatch = attrs.match(/\sstyle=(['"])(.*?)\1/i);

    if (!styleMatch) {
      return `<img${attrs} style="${imageRules}">`;
    }

    const quote = styleMatch[1];
    const existing = styleMatch[2].trim();
    const separator = existing.length > 0 && !existing.endsWith(";") ? ";" : "";
    const merged = `${existing}${separator}${imageRules}`;

    return match.replace(styleMatch[0], ` style=${quote}${merged}${quote}`);
  });
}

export function confirmationEmail(input: {
  projectName: string;
  confirmUrl: string;
  unsubUrl: string;
}): TemplateResult {
  return {
    subject: `Confirm your subscription to ${input.projectName} updates`,
    html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:ui-sans-serif,system-ui,sans-serif;">
  <div style="max-width:520px;margin:40px auto;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
    <div style="padding:32px 32px 24px;">
      <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#8B5E3C;text-transform:uppercase;letter-spacing:0.05em;">
        ${input.projectName}
      </p>
      <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#0f172a;line-height:1.3;">
        Confirm your subscription
      </h1>
      <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">
        Someone (hopefully you) signed up to receive changelog updates from
        <strong>${input.projectName}</strong>. Click below to confirm.
      </p>
      <a href="${input.confirmUrl}" style="display:inline-block;background:#8B5E3C;color:#ffffff;font-size:14px;font-weight:600;padding:12px 24px;border-radius:8px;text-decoration:none;">
        Yes, subscribe me ->
      </a>
      <p style="margin:24px 0 0;font-size:13px;color:#94a3b8;line-height:1.6;">
        If this was not you, ignore this email. You will not receive updates unless confirmed.
      </p>
    </div>
    <div style="padding:16px 32px;background:#f8fafc;border-top:1px solid #f1f5f9;">
      <p style="margin:0;font-size:12px;color:#94a3b8;">
        Do not want emails from ${input.projectName}?
        <a href="${input.unsubUrl}" style="color:#94a3b8;">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>`,
  };
}

export function notificationEmail(input: {
  projectName: string;
  posts: Array<{
    title: string;
    category: string;
    bodyHtml: string;
    date: string;
  }>;
  changelogUrl: string;
  unsubUrl: string;
}): TemplateResult {
  const categoryColors: Record<string, { bg: string; color: string }> = {
    feature: { bg: "#DBEAFE", color: "#1E3A8A" },
    fix: { bg: "#FEE2E2", color: "#991B1B" },
    improvement: { bg: "#DCFCE7", color: "#166534" },
    other: { bg: "#F1F5F9", color: "#475569" },
  };

  const postHtml = input.posts
    .map((post) => {
      const category = categoryColors[post.category] ?? categoryColors.other;
      const bodyHtml = withEmailImageStyles(post.bodyHtml);
      return `<div style="margin-bottom:28px;padding-bottom:28px;border-bottom:1px solid #f1f5f9;">
  <span style="display:inline-block;margin-bottom:10px;padding:2px 10px;border-radius:999px;font-size:11px;font-weight:700;text-transform:capitalize;background:${category.bg};color:${category.color};">
    ${post.category}
  </span>
  <h2 style="margin:0 0 8px;font-size:18px;font-weight:700;color:#0f172a;line-height:1.3;">
    ${post.title}
  </h2>
  <p style="margin:0 0 12px;font-size:12px;color:#94a3b8;">${post.date}</p>
  <div style="font-size:14px;color:#374151;line-height:1.7;">${bodyHtml}</div>
</div>`;
    })
    .join("");

  const subject =
    input.posts.length === 1
      ? `What's new in ${input.projectName}: ${input.posts[0]?.title}`
      : `${input.posts.length} new updates from ${input.projectName}`;

  return {
    subject,
    html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:ui-sans-serif,system-ui,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
    <div style="padding:28px 32px 8px;">
      <p style="margin:0 0 20px;font-size:13px;font-weight:600;color:#8B5E3C;text-transform:uppercase;letter-spacing:0.05em;">${input.projectName} - What's New</p>
      ${postHtml}
      <div style="margin-top:8px;">
        <a href="${input.changelogUrl}" style="display:inline-block;background:#f8fafc;border:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:500;padding:10px 20px;border-radius:8px;text-decoration:none;">
          View full changelog ->
        </a>
      </div>
    </div>
    <div style="padding:16px 32px;background:#f8fafc;border-top:1px solid #f1f5f9;margin-top:24px;">
      <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6;">
        You are receiving this because you subscribed to updates from <strong>${input.projectName}</strong>.
        <a href="${input.unsubUrl}" style="color:#94a3b8;">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>`,
  };
}

export function testEmail(input: { projectName: string }): TemplateResult {
  return {
    subject: `Email test - ${input.projectName}`,
    html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:ui-sans-serif,system-ui,sans-serif;">
  <div style="max-width:480px;margin:40px auto;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;padding:32px;">
    <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#0f172a;">Email is working</h1>
    <p style="margin:0 0 16px;font-size:15px;color:#475569;line-height:1.6;">
      Your Resend API key is configured for <strong>${input.projectName}</strong>.
      Subscribers will receive updates from this sender.
    </p>
  </div>
</body>
</html>`,
  };
}
