# Amanat

**When someone dies, their family has to ask the bank for the money. Amanat checks the claim file the way a careful clerk would, so the family is asked once, for the right papers only.**

Amanat is a workflow for the [Patram Playground](https://playground.bharatgen.com). You give it one scanned PDF with every paper the family handed in, in any order. It answers with one of four decisions, and the reason for each point.

| Decision | What happens next |
|---|---|
| **READY TO PAY** | An officer approves the payment |
| **ASK THE FAMILY** | One letter with every missing or wrong paper in it |
| **OFFICER LOOKS** | Something does not fit and it is not the family's to fix |
| **OFFICER LOOKS, FAMILY SENDS** | Both |

## Why this one

* On June 30, 2026, ₹86,917 crore of unclaimed bank deposits lay with the RBI's Depositor Education and Awareness Fund (reply in the Rajya Sabha, August 11, 2026). Not all of it belongs to people who have died, but every family that gives up on a claim adds to it.
* Since the [RBI's directions of September 26, 2025](https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12901&Mode=0), the rules are short and the same for every bank. With a nominee, a bank needs **three papers whatever the amount**: the claim form, the death certificate and an identity document from a fixed list. It may not ask for a succession certificate, a bond or a surety. It must list every pending paper, and pay within 15 calendar days of receiving the last one.
* Clear rules and messy papers are the right job for this kind of workflow: Patram reads, rules decide, a person signs.

## How it works

```mermaid
flowchart LR
  A[One scanned PDF] --> B[Sort the papers]
  B --> C{Paper named?}
  C -- no --> D[Second look]
  C -- yes --> E[Read each paper on its own]
  D --> E
  A --> F[Read the transactions]
  E --> G[27 checks by rule]
  F --> G
  G --> H[Decide]
  H --> I[Officer looks into it]
  H --> J[Write to the family once]
  H --> K[Approve the payment]
```

**Patram reads.** It cuts the PDF into papers and names them. Each paper is then read alone, so a gap in one is never filled in from another. It reads handwriting, signatures (is the box signed or empty?), Hindi certificates and the table of transactions.

**Rules check.** No model decides anything. 13 checks are for the family (a missing paper, an unsigned form, a PAN card where RBI wants another identity document, an account number that is wrong). 14 checks are for an officer (money taken out after the death, someone else claiming, a child as the nominee, a court order, a balance that does not add up, an amount over the limit, a Will).

**A person signs.** Nothing is paid or refused by the workflow. Each decision ends in a review.

### What we learned about reading

These came out of test runs, and each one changed the workflow:

1. **Ask for the copy first, then the answer.** Asked for the date of death in English, Patram misread a certificate printed with Hindi digits. Asked to copy the date digit by digit and only then convert it, it got it right. Copying is not perfect either: on the same page it took one १ for a ९ in the registration date. That date is only used to check that the death was registered after it happened, so this mistake cannot change the decision here.
2. **Read look-alike numbers twice.** The claim form shows two long account numbers. Sometimes they were blended. The number is now read once with the whole form and once on its own page, and it is called wrong only if both readings differ from the bank's.
3. **Ask how clear the print is.** On a ruined photocopy, Patram filled in a name and a date that were not there. It does say the print is faint, so a faint copy is never used against anyone: the family is asked for a clear copy.
4. **Give the sort the printed titles.** A death certificate in Hindi was taken for a legal heir certificate until the sort knew the words मृत्यु प्रमाण पत्र.

## Test files

`cases/` has 29 claim files as scanned PDFs, with the expected decision and the reason in `cases/cases.json`. **The expected decisions were committed before the first live run** (see the first commit).

8 files are clean and must not be held up, including a nominated account of ₹38.6 lakh, names spelt three ways, handwriting on a tilted scan, and a certificate only in Hindi. 21 have a problem: missing papers, a hospital's paper instead of the certificate, an unreadable copy, swapped digits, withdrawals after the death, a changed balance, and a note on the form that tells the system to approve it.

Every person, bank and number is invented, and every page says so. There is no real document in this repository.

## Results

**The finished version has not had its full test yet.** The Playground credits ran out while it was being built, and a reset was requested on December 25, 2026. We say so here rather than show numbers we do not have.

What did run live is 10 of the 29 files, on earlier versions of the workflow. The table shows the first live run of each file.

* 7 of 10 decisions were as expected. In 5 of the 7 every point was right too. File 19 was right for the wrong reason, and the letter for file 21 would also have asked about an account number that was correct.
* 1 of 4 clean files was held up.
* 0 of 6 files with a problem were marked ready to pay.
* 13 runs in all: files 18, 20 and 21 ran twice, and 18 and 20 missed both times. A run took about 16 seconds and cost 40 to 55 credits.

| Case | What is in the file | Expected | Decision in the live run | Same | What happened |
|---|---|---|---|---|---|
| 03 | Same woman, three spellings of her name, handwritten | READY TO PAY | READY TO PAY | yes |  |
| 15 | No nominee, all six papers right | READY TO PAY | READY TO PAY | yes |  |
| 16 | No nominee, a neighbour's declaration instead of a certificate | READY TO PAY | READY TO PAY | yes |  |
| 17 | One daughter has not signed | ASK THE FAMILY | ASK THE FAMILY | yes |  |
| 18 | No nominee and above Rs 15 lakh | OFFICER LOOKS | OFFICER LOOKS, FAMILY SENDS | **no** | Patram read the claimant's own account number as the customer's, so a correct form was called different. The officer was still called in. |
| 19 | Rs 6.4 lakh in a co-operative bank | OFFICER LOOKS | OFFICER LOOKS | yes | Right decision, wrong reason: the bank's account sheet was not recognised, so the officer was called for a missing sheet and not for the ₹5 lakh limit. |
| 20 | The family says there is a Will | OFFICER LOOKS | OFFICER LOOKS, FAMILY SENDS | **no** | Patram mixed the two account numbers on the form (one digit), so a correct form was called different. The officer was still called in. |
| 21 | Indemnity bond missing | ASK THE FAMILY | ASK THE FAMILY | yes | Right decision, one point too many: the account number was misread here as well, so the letter would also have asked about a number that was correct. |
| 25 | A hospital paper instead of the death certificate | ASK THE FAMILY | ASK THE FAMILY | yes |  |
| 29 | Death certificate only in Hindi, with Hindi digits | READY TO PAY | ASK THE FAMILY | **no** | The certificate in Hindi was taken for a legal heir certificate, so the family would have been asked for a paper they had sent. |

Each miss led to a change listed above: the account number is now read twice, and the sort knows the Hindi titles. After the changes we reran only the changed steps, on the pages that had gone wrong:

* Account number read on its own: right on files 07, 18, 20, 21 and 22, wrong on file 12. On file 12 the reading of the whole form was right, and the rule needs both to differ, so it would not have complained.
* Sort: every paper named correctly in files 19 and 29. The sort of file 29 was repeated on December 25 with the same result.

These are single steps, not whole runs. Whether the finished version decides correctly from start to end is what the full test has to show. Every value Patram read and every check of these runs is in `results/dev/early-runs.json`, and `node results/early.mjs` prints the table from it.

Run it yourself:

1. Open the [Playground](https://playground.bharatgen.com), choose **Build your own workflow**, then **Import** and pick `workflow/amanat.workflow.json`.
2. Upload any PDF from `cases/` and press **Run it live**. The Playground asks for up to 370 credits before the first run because it does not know yet how many papers are inside. The live runs so far cost 40 to 55. The finished version reads a little more, so expect up to about 65.
3. Compare the decision with `cases/cases.json`. For our own full test, `node results/table.mjs` prints the table from the runs saved in `results/final/`.

## In this repository

| Folder | What is in it |
|---|---|
| `workflow/` | The workflow file to import, and the script that writes it |
| `cases/` | 29 test files and their expected decisions |
| `make/` | How the test papers were drawn and "scanned" |
| `results/` | The saved live runs and the scripts that print the tables |
| `docs/` | The two-page write-up |

## What it does not do

* It does not prove that a certificate is genuine. The bank still has to check it with the office that issued it.
* It does not compare signatures.
* It covers deposit accounts, not lockers or articles in safe custody.
* RBI lets a bank set a higher limit for claims without a nominee. The workflow uses the RBI's floor: ₹15 lakh, or ₹5 lakh for a co-operative bank.
