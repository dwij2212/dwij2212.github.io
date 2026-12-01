---
permalink: /cv/
title: "CV"
author_profile: true
redirect_from:
  - /resume
---

{% assign cv_pdf = '/files/Dwij_Mehta_CV.pdf' | relative_url %}

<p><a href="{{ cv_pdf }}" class="btn btn--primary" download>Download PDF</a></p>

<div id="cv-viewer" class="pdf-viewer" data-src="{{ cv_pdf }}">
  <p class="pdf-viewer__loading">Loading CV&hellip; If it doesn't appear, <a href="{{ cv_pdf }}">open the PDF directly</a>.</p>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<script src="{{ '/assets/js/pdf-viewer.js' | relative_url }}"></script>
