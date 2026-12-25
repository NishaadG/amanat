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

`cases/` has 29 claim files as scanned PDFs, with the expected decision and the reason in `cases/cases.json`. **The expected decisions were committed before the test run** (see the first commit).

8 files are clean and must not be held up, including a nominated account of ₹38.6 lakh, names spelt three ways, handwriting on a tilted scan, and a certificate only in Hindi. 21 have a problem: missing papers, a hospital's paper instead of the certificate, an unreadable copy, swapped digits, withdrawals after the death, a changed balance, and a note on the form that tells the system to approve it.

Every person, bank and number is invented, and every page says so. There is no real document in this repository.

## Results

<!-- results -->

Run it yourself:

1. Open the [Playground](https://playground.bharatgen.com), choose **Build your own workflow**, then **Import** and pick `workflow/amanat.workflow.json`.
2. Upload any PDF from `cases/` and press **Run it live**. The Playground asks for up to 370 credits before the first run because it does not know yet how many papers are inside. A run really costs about 45 to 65.
3. `node results/table.mjs` prints the table from the saved runs in `results/final/`: every value Patram read, every check and the decision.

## In this repository

| Folder | What is in it |
|---|---|
| `workflow/` | The workflow file to import, and the script that writes it |
| `cases/` | 29 test files and their expected decisions |
| `make/` | How the test papers were drawn and "scanned" |
| `results/` | The saved runs and the table |
| `docs/` | The two-page write-up |

## What it does not do

* It does not prove that a certificate is genuine. The bank still has to check it with the office that issued it.
* It does not compare signatures.
* It covers deposit accounts, not lockers or articles in safe custody.
* RBI lets a bank set a higher limit for claims without a nominee. The workflow uses the RBI's floor: ₹15 lakh, or ₹5 lakh for a co-operative bank.
