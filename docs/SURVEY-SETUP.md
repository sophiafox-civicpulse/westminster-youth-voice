# Setting up Civic Pulse survey

The survey is **not** built into the website. It runs as a Google Form that
you own and control. The website only links to it.

This matters because the people answering are 16-18 year olds. Their answers
should sit on a platform where you are clearly the data controller, not in the
website's database.

---

## 1. Build the form from your question list

Create a new Google Form at <https://forms.google.com> while signed in to the
project's Google account. Add your questions in the four sections used on the
site:

1. About local government
2. Taking action
3. Your voice and influence
4. Opportunities to get involved

Use **Sections** in Google Forms (the "Add section" button) so each part
appears on its own page.

## 2. Make the first question the eligibility check

The very first question should be the check you proposed:

> I am aged 16-18 and live in Westminster

- Question type: **Multiple choice**, with the answers **Yes** and **No**.
- Make it **Required**.
- Click the three dots on the question → **Go to section based on answer**.
  - **Yes** → continue to the next section.
  - **No** → **Submit form**.

Anyone who answers "No" goes straight to the end, and nothing else is
collected.

## 3. The ward question

Add a **Multiple choice** question asking which ward they live in, with these
19 options:

Abbey Road · Bayswater · Church Street · Harrow Road · Hyde Park ·
Knightsbridge and Belgravia · Lancaster Gate · Little Venice · Maida Vale ·
Marylebone · Pimlico North · Pimlico South · Queen's Park · Regent's Park ·
St James's · Vincent Square · West End · Westbourne · **Other**

Turn on the **"Other"** option. Its text box must ask only for the **first
half of the postcode**, for example `W2` or `SW1V`. Do not ask for a full
postcode or a road name.

**Why:** a full postcode, an age band and a school together can be enough to
identify a young person.

A clear way to word it: _"If you're not sure of your ward, choose Other and
type only the first part of your postcode (for example W2 or SW1V)."_

## 4. Don't ask for anything that identifies someone

Do **not** include questions asking for:

- names
- email addresses
- schools
- dates of birth

An age band (for example 16 / 17 / 18) is fine if you need it.

## 5. Settings: keep it anonymous

In the form, open **Settings** (the gear or "Settings" tab):

- **Responses → Collect email addresses:** set to **Do not collect**.
- **Responses → Limit to 1 response:** leave **OFF**. This setting forces
  people to sign in to a Google account, which removes anonymity.
- **Presentation → Show link to submit another response:** your choice.

## 6. Put the link on the website

1. In the form, click **Send** → the link icon → tick **Shorten URL** if you
   like → **Copy**.
2. Open `src/data/site.ts` (or ask Lovable to do it) and paste the link into
   `surveyUrl`:

   ```ts
   surveyUrl: "https://forms.gle/your-form-link",
   ```

3. Save and publish. Every "Take the survey" button on the site now opens the
   form in a new tab. While `surveyUrl` is empty, the buttons show "Survey
   opening soon" and can't be clicked.
4. The Findings and Methodology pages now say "Data collection is under way"
   automatically. Ask Lovable to make the same change to the "Current stage"
   lines in `public/llms.txt` and `public/llms-full.txt`, which don't update
   on their own.

## Before you share it

- Test the form yourself, answering "No" to the first question, to check it
  ends straight away.
- Check the Responses tab shows no email addresses.
- Decide and publish on /methodology: how long responses are kept, who can see
  them, and how results will be reported. Schools will ask.
