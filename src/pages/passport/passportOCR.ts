import {
  createWorker,
  type Worker,
} from "tesseract.js";

export type PassportOCRResult = {
  customerName: string;
  passportNumber: string;
  nationality: string;
  gender: string;
  dateOfBirth: string;
  issueDate: string;
  expiryDate: string;
};

let worker: Worker | null = null;

/* =========================================================
   OCR WORKER
========================================================= */

const createOCRWorker = async () => {
  if (worker) {
    return worker;
  }

  worker = await createWorker("eng");

  await worker.setParameters({
    
    preserve_interword_spaces: "1",
  });

  return worker;
};

/* =========================================================
   BASIC MRZ CLEANING
========================================================= */

const cleanMRZ = (value: string): string => {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9<]/g, "");
};

/* =========================================================
   DATE VALIDATION
========================================================= */

const isValidDateParts = (
  year: number,
  month: number,
  day: number
): boolean => {
  if (month < 1 || month > 12) {
    return false;
  }

  if (day < 1 || day > 31) {
    return false;
  }

  const date = new Date(
    year,
    month - 1,
    day
  );

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

/* =========================================================
   DOB
   YYMMDD
========================================================= */

const convertBirthDate = (
  value: string
): string => {
  if (!/^\d{6}$/.test(value)) {
    return "";
  }

  const yy = Number(
    value.substring(0, 2)
  );

  const month = Number(
    value.substring(2, 4)
  );

  const day = Number(
    value.substring(4, 6)
  );

  const currentYear =
    new Date().getFullYear();

  const currentShort =
    currentYear % 100;

  const year =
    yy <= currentShort
      ? 2000 + yy
      : 1900 + yy;

  if (
    !isValidDateParts(
      year,
      month,
      day
    )
  ) {
    return "";
  }

  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
};

/* =========================================================
   EXPIRY DATE
   YYMMDD
========================================================= */

const convertExpiryDate = (
  value: string
): string => {
  if (!/^\d{6}$/.test(value)) {
    return "";
  }

  const yy = Number(
    value.substring(0, 2)
  );

  const month = Number(
    value.substring(2, 4)
  );

  const day = Number(
    value.substring(4, 6)
  );

  /*
    Passport expiry dates in normal
    current use should be 2000+.
  */

  const year = 2000 + yy;

  if (
    !isValidDateParts(
      year,
      month,
      day
    )
  ) {
    return "";
  }

  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
};

/* =========================================================
   NATIONALITY
========================================================= */

const nationalityMap: Record<
  string,
  string
> = {
  PAK: "Pakistan",
  CAN: "Canada",
  USA: "United States",
  GBR: "United Kingdom",
  AUS: "Australia",
  NZL: "New Zealand",
  IND: "India",
  ARE: "United Arab Emirates",
  UAE: "United Arab Emirates",
  SAU: "Saudi Arabia",
  QAT: "Qatar",
  OMN: "Oman",
  KWT: "Kuwait",
  BHR: "Bahrain",
  TUR: "Turkey",
  CHN: "China",
  JPN: "Japan",
  KOR: "South Korea",
  MYS: "Malaysia",
  SGP: "Singapore",
  THA: "Thailand",
  IDN: "Indonesia",
  DEU: "Germany",
  FRA: "France",
  ITA: "Italy",
  ESP: "Spain",
  PRT: "Portugal",
  NLD: "Netherlands",
  BEL: "Belgium",
  CHE: "Switzerland",
  AUT: "Austria",
  SWE: "Sweden",
  NOR: "Norway",
  DNK: "Denmark",
  FIN: "Finland",
  RUS: "Russia",
  UKR: "Ukraine",
  BRA: "Brazil",
  ARG: "Argentina",
  MEX: "Mexico",
  ZAF: "South Africa",
  EGY: "Egypt",
  NGA: "Nigeria",
  IRN: "Iran",
  IRQ: "Iraq",
  AFG: "Afghanistan",
  BGD: "Bangladesh",
  NPL: "Nepal",
  LKA: "Sri Lanka",
};

/*
  Some OCR mistakes happen specifically
  in the 3-letter nationality field.

  Example:
  PAK -> PAK
  PAK -> PA K
  PAK -> PAK
*/

const normalizeNationality = (
  value: string
): string => {
  const cleaned = value
    .toUpperCase()
    .replace(/[^A-Z]/g, "");

  if (!cleaned) {
    return "";
  }

  /*
    Exact match first.
  */

  if (nationalityMap[cleaned]) {
    return nationalityMap[cleaned];
  }

  /*
    Small OCR correction for common
    3-character country codes.
  */

  const aliases: Record<
    string,
    string
  > = {
    PAK: "Pakistan",
    PAKI: "Pakistan",
    PK: "Pakistan",

    CAN: "Canada",
    CA: "Canada",

    USA: "United States",
    US: "United States",

    GBR: "United Kingdom",
    UK: "United Kingdom",

    AUS: "Australia",
    AU: "Australia",

    IND: "India",
    IN: "India",

    ARE: "United Arab Emirates",
    UAE: "United Arab Emirates",

    SAU: "Saudi Arabia",
    KSA: "Saudi Arabia",

    CHN: "China",
    CN: "China",

    JPN: "Japan",
    JP: "Japan",

    KOR: "South Korea",
    KR: "South Korea",

    DEU: "Germany",
    GER: "Germany",

    FRA: "France",
    FR: "France",

    ITA: "Italy",

    ESP: "Spain",

    MYS: "Malaysia",

    SGP: "Singapore",

    THA: "Thailand",
  };

  return aliases[cleaned] || "";
};

/* =========================================================
   GENDER
========================================================= */

const normalizeGender = (
  value: string
): string => {
  const cleaned = value
    .toUpperCase()
    .replace(/[^MF]/g, "");

  if (cleaned === "M") {
    return "Male";
  }

  if (cleaned === "F") {
    return "Female";
  }

  return "";
};

/* =========================================================
   PASSPORT NUMBER
========================================================= */

const cleanPassportNumber = (
  value: string
): string => {
  return value
    .toUpperCase()
    .replace(/</g, "")
    .replace(/[^A-Z0-9]/g, "")
    .trim();
};

/* =========================================================
   NAME CLEANER
========================================================= */

const cleanPassportName = (
  value: string
): string => {
  let name = value
    .toUpperCase()
    .replace(/[^A-Z<]/g, "");

  /*
    Tesseract often reads MRZ filler "<"
    as the letter "L".

    Example:
    USMANLLLLLLLL
    becomes:
    USMAN<<
  */

  name = name.replace(
    /L{2,}/g,
    "<<"
  );

  /*
    MRZ filler "<" becomes a space.
  */

  name = name.replace(
    /<+/g,
    " "
  );

  /*
    Remove repeated OCR garbage.
    Example:
    SSSSS -> removed
    XXXXX -> removed
    LLLLL -> removed
  */

  name = name.replace(
    /\b([A-Z])\1{2,}\b/g,
    " "
  );

  /*
    Remove extra spaces.
  */

  name = name
    .replace(/\s+/g, " ")
    .trim();

  return name;
};

/* =========================================================
   MRZ NAME PARSER
========================================================= */

const parseMRZName = (
  line1: string
): string => {
  /*
    TD3:

    P<COUNTRY
    SURNAME<<GIVEN<NAMES<<<<
  */

  const namePart =
    line1.substring(5, 44);

  /*
    Split ONLY on the MRZ
    surname/given-name separator.
  */

  const sections =
    namePart.split("<<");

 const surname = cleanPassportName(
  sections[0] || ""
);

const givenNames = cleanPassportName(
  sections
    .slice(1)
    .join(" ")
);

// Remove common OCR garbage that can appear
// between the surname and given-name parts.
const removeOCRGarbage = (
  value: string
): string => {
  return value
    .replace(
      /\b(ECDEES|ECDEE|ECOEES|SNAME|NAME)\b/gi,
      ""
    )
    .replace(
      /\b([A-Z])\1{2,}\b/g,
      ""
    )
    .replace(
      /\s+/g,
      " "
    )
    .trim();
};

const cleanedSurname =
  removeOCRGarbage(surname);

const cleanedGivenNames =
  removeOCRGarbage(givenNames);

const fullName = [
  cleanedGivenNames,
  cleanedSurname,
]
  .filter(Boolean)
  .join(" ")
  .replace(/\s+/g, " ")
  .trim();

return fullName;

};

/* =========================================================
   MRZ LINE SCORE
========================================================= */

const scoreMRZLine = (
  line: string
): number => {
  let score = 0;

  if (
    line.length >= 40
  ) {
    score += 20;
  }

  if (
    line.length >= 44
  ) {
    score += 20;
  }

  if (
    line.includes("<")
  ) {
    score += 20;
  }

  if (
    /^P[A-Z<]/.test(line)
  ) {
    score += 40;
  }

  return score;
};

/* =========================================================
   FIND MRZ LINES
========================================================= */

const findMRZLines = (
  text: string
) => {
  const rawLines =
    text.split(/\r?\n/);

  const candidates =
    rawLines
      .map((line) =>
        cleanMRZ(line)
      )
      .filter(
        (line) =>
          line.length >= 30
      )
      .filter(
        (line) =>
          line.includes("<")
      );

  let bestPair:
    | {
        line1: string;
        line2: string;
        score: number;
      }
    | null = null;

  for (
    let i = 0;
    i < candidates.length;
    i++
  ) {
    const first =
      candidates[i];

    /*
      First MRZ line must begin with P.
    */

    if (
      !/^P[A-Z<]/.test(first)
    ) {
      continue;
    }

    for (
      let j = i + 1;
      j < candidates.length;
      j++
    ) {
      const second =
        candidates[j];

      if (
        second.length < 30
      ) {
        continue;
      }

      /*
        Second line should contain:
        passport number
        nationality
        DOB
        gender
        expiry
      */

      let score =
        scoreMRZLine(first) +
        scoreMRZLine(second);

      if (
        second.length >= 40
      ) {
        score += 30;
      }

      /*
        Positions 10-12 should
        normally be letters.
      */

      const nationality =
        second.substring(
          10,
          13
        );

      if (
        /^[A-Z]{3}$/.test(
          nationality
        )
      ) {
        score += 30;
      }

      /*
        DOB should contain six digits.
      */

      const dob =
        second.substring(
          13,
          19
        );

      if (
        /^\d{6}$/.test(dob)
      ) {
        score += 20;
      }

      /*
        Gender.
      */

      const gender =
        second.substring(
          20,
          21
        );

      if (
        gender === "M" ||
        gender === "F"
      ) {
        score += 20;
      }

      /*
        Expiry.
      */

      const expiry =
        second.substring(
          21,
          27
        );

      if (
        /^\d{6}$/.test(expiry)
      ) {
        score += 20;
      }

      if (
        !bestPair ||
        score > bestPair.score
      ) {
        bestPair = {
          line1: first,
          line2: second,
          score,
        };
      }
    }
  }

  if (!bestPair) {
    return null;
  }

  return {
    line1: bestPair.line1,
    line2: bestPair.line2,
  };
};

/* =========================================================
   EXTRACT MRZ
========================================================= */

const extractMRZ = (
  text: string
): PassportOCRResult | null => {


  const detected =
    findMRZLines(text);

  if (!detected) {
    return null;
  }

  let line1 =
    detected.line1;

  let line2 =
    detected.line2;

  /*
    TD3 MRZ is exactly 44 characters.
  */

  line1 =
    line1
      .padEnd(44, "<")
      .substring(0, 44);

  line2 =
    line2
      .padEnd(44, "<")
      .substring(0, 44);

  /*
    Verify document type.
  */

  const documentType =
    line1.substring(0, 2);

  if (
    !documentType.startsWith("P")
  ) {
    return null;
  }

  /* -------------------------------------------------------
     NAME
  ------------------------------------------------------- */

  const customerName =
    parseMRZName(line1);

  /* -------------------------------------------------------
     PASSPORT NUMBER
  ------------------------------------------------------- */

  const passportNumber =
    cleanPassportNumber(
      line2.substring(0, 9)
    );

  /* -------------------------------------------------------
     NATIONALITY
  ------------------------------------------------------- */

  const nationalityCode =
    line2.substring(10, 13);

  const nationality =
    normalizeNationality(
      nationalityCode
    );

  /* -------------------------------------------------------
     DATE OF BIRTH
  ------------------------------------------------------- */

  const dateOfBirth =
    convertBirthDate(
      line2.substring(13, 19)
    );

  /* -------------------------------------------------------
     GENDER
  ------------------------------------------------------- */

  const gender =
    normalizeGender(
      line2.substring(20, 21)
    );

  /* -------------------------------------------------------
     EXPIRY
  ------------------------------------------------------- */

  const expiryDate =
    convertExpiryDate(
      line2.substring(21, 27)
    );

  /*
    Standard TD3 MRZ does NOT contain
    passport issue date.

    We leave this blank rather than
    inventing an incorrect date.
  */

const extractIssueDate = (
  text: string,
  expiryDate: string
): string => {
  const normalized = text.toUpperCase();

  const monthMap: Record<string, string> = {
    JAN: "01",
    FEB: "02",
    MAR: "03",
    APR: "04",
    MAY: "05",
    JUN: "06",
    JUL: "07",
    AUG: "08",
    SEP: "09",
    OCT: "10",
    NOV: "11",
    DEC: "12",
  };

  const normalizeMonth = (value: string): string => {
    let month = value
      .toUpperCase()
      .replace(/0/g, "O")
      .replace(/7/g, "T")
      .substring(0, 3);

    if (monthMap[month]) {
      return monthMap[month];
    }

    let best = "";
    let bestScore = 99;

    for (const code of Object.keys(monthMap)) {
      let score = 0;

      for (let i = 0; i < 3; i++) {
        if (month[i] !== code[i]) {
          score++;
        }
      }

      if (score < bestScore) {
        bestScore = score;
        best = code;
      }
    }

    return bestScore <= 1
      ? monthMap[best]
      : "";
  };

  const pattern =
    /\b(\d{1,2})[\s.\-\/]*([A-Z0-9]{3,9})[\s.\-\/]+(\d{4})\b/gi;

  const dates: string[] = [];

  let match: RegExpExecArray | null;

  while (
    (match = pattern.exec(normalized)) !== null
  ) {
    const day = Number(match[1]);
    const month = normalizeMonth(match[2]);
    const year = Number(match[3]);

    if (!month) continue;

    if (
      !isValidDateParts(
        year,
        Number(month),
        day
      )
    ) {
      continue;
    }

    dates.push(
      `${year}-${month}-${String(day).padStart(2, "0")}`
    );
  }

  console.log(
    "OCR detected printed dates:",
    dates
  );

  /*
   * Expiry ko hata do.
   */

  const possibleIssueDates =
    dates.filter(
      (date) => date !== expiryDate
    );

  /*
   * DOB bhi usually sab se purani date hogi.
   * Isliye oldest date remove kar dete hain.
   */

  if (possibleIssueDates.length <= 1) {
    return possibleIssueDates[0] || "";
  }

  possibleIssueDates.sort();

  /*
   * Example:
   *
   * 1997-06-26  DOB
   * 2018-10-25  ISSUE
   * 2028-10-28  EXPIRY
   *
   * Expiry already removed.
   * First date = DOB.
   * Second date = ISSUE.
   */

  return possibleIssueDates[1] || "";
};

const issueDate = extractIssueDate(
  text,
  expiryDate
);

  /*
    Must have at least some useful data.
  */

  if (
    !passportNumber &&
    !customerName &&
    !nationality &&
    !dateOfBirth &&
    !expiryDate
  ) {
    return null;
  }

  return {
    customerName,
    passportNumber,
    nationality,
    gender,
    dateOfBirth,
    issueDate,
    expiryDate,
  };
};

/* =========================================================
   MAIN OCR
========================================================= */

export const scanPassport =
  async (
    file: File
  ): Promise<
    PassportOCRResult | null
  > => {
    try {
      const ocrWorker =
        await createOCRWorker();

      /*
        OCR complete passport.
      */

      const result =
        await ocrWorker.recognize(
          file
        );

      const text =
        result.data.text || "";

      console.log(
        "========== PASSPORT OCR =========="
      );

      console.log(text);

      console.log(
        "==================================="
      );

      const parsed =
        extractMRZ(text);

      if (!parsed) {
        console.warn(
          "Passport MRZ could not be detected."
        );

        return null;
      }

      console.log(
        "Passport OCR Parsed:",
        parsed
      );

      return parsed;
    } catch (error) {
      console.error(
        "Passport OCR Error:",
        error
      );

      return null;
    }
  };

/* =========================================================
   TERMINATE WORKER
========================================================= */

export const terminatePassportOCR =
  async () => {
    if (!worker) {
      return;
    }

    try {
      await worker.terminate();
    } catch (error) {
      console.error(
        "Passport OCR worker termination error:",
        error
      );
    }

    worker = null;
  };