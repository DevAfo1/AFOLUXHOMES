<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes" />
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Afoluxhomes news feed</title>
        <style>
          *{box-sizing:border-box}
          body{margin:0;background:#080707;color:#e7e5e4;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.55}
          .wrap{max-width:820px;margin:0 auto;padding:28px 16px 48px}
          .top{border-bottom:1px solid rgba(251,191,36,.18);padding-bottom:20px;margin-bottom:22px}
          .brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:#fcd34d;font-weight:700;font-size:12px;letter-spacing:.22em;text-transform:uppercase}
          h1{margin:14px 0 6px;font-size:28px;line-height:1.2;color:#fff;font-family:Georgia,"Times New Roman",serif}
          .lead{margin:0;color:#a8a29e;font-size:15px}
          .item{display:block;text-decoration:none;color:inherit;border:1px solid rgba(251,191,36,.16);background:#12100c;border-radius:16px;padding:16px 18px;margin-bottom:12px;transition:border-color .2s,transform .2s}
          .item:hover{border-color:rgba(251,191,36,.5)}
          .meta{font-size:12px;color:#a8a29e;margin-bottom:6px}
          .title{font-size:18px;font-weight:700;color:#fff;margin:0 0 6px;font-family:Georgia,"Times New Roman",serif}
          .desc{margin:0;font-size:14px;color:#a8a29e}
          .more{display:inline-block;margin-top:10px;font-size:13px;font-weight:700;color:#fcd34d}
          .foot{margin-top:26px;text-align:center;font-size:12px;color:#78716c}
          .foot a{color:#fcd34d;text-decoration:none}
          @media (max-width:560px){
            .wrap{padding:20px 12px 36px}
            h1{font-size:23px}
            .item{padding:14px;border-radius:14px}
            .title{font-size:16px}
            .desc{font-size:13px}
          }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="top">
            <a class="brand" href="https://afoluxhomes.vercel.app/">Afoluxhomes</a>
            <h1><xsl:value-of select="rss/channel/title" /></h1>
            <p class="lead"><xsl:value-of select="rss/channel/description" /></p>
          </div>
          <xsl:for-each select="rss/channel/item">
            <a class="item" href="{link}">
              <div class="meta">
                <xsl:value-of select="substring(pubDate, 6, 11)" />
              </div>
              <p class="title"><xsl:value-of select="title" /></p>
              <p class="desc"><xsl:value-of select="description" /></p>
              <span class="more">Read more</span>
            </a>
          </xsl:for-each>
          <p class="foot">
            This is the Afoluxhomes RSS feed. Paste <a href="https://afoluxhomes.vercel.app/rss.xml">afoluxhomes.vercel.app/rss.xml</a> into any feed reader app.
          </p>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
