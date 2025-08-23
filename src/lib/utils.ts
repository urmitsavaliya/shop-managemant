
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'USD', compact: boolean = false) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      notation: compact ? 'compact' : 'standard',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (e) {
     return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: compact ? 'compact' : 'standard',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
}

export function formatIndianCurrency(amount: number) {
    const formatter = new Intl.NumberFormat('en-IN', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    return formatter.format(amount);
}


export function getContrastingTextColor(hexColor: string): string {
    if (!hexColor) return '#000000';
    
    // Convert hex to RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);

    // Calculate luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    return luminance > 0.5 ? '#000000' : '#FFFFFF';
}


export function numberToWords(num: number): string {
    const a = [
        '', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ',
        'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '
    ];
    const b = [
        '', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'
    ];

    if (num === 0) return 'zero';

    let str = '';

    const handleCrores = (n: number) => {
        if (n >= 10000000) {
            str += handleLakhs(Math.floor(n / 10000000)) + 'crore ';
            n %= 10000000;
        }
        return n;
    };

    const handleLakhs = (n: number) => {
        if (n >= 100000) {
            str += handleThousands(Math.floor(n / 100000)) + 'lakh ';
            n %= 100000;
        }
        return n;
    };

    const handleThousands = (n: number) => {
        if (n >= 1000) {
            str += handleHundreds(Math.floor(n / 1000)) + 'thousand ';
            n %= 1000;
        }
        return n;
    };

    const handleHundreds = (n: number) => {
        if (n >= 100) {
            str += a[Math.floor(n / 100)] + 'hundred ';
            n %= 100;
        }
        return n;
    };

    const handleTens = (n: number) => {
        if (n >= 20) {
            str += b[Math.floor(n / 10)] + ' ';
            n %= 10;
        }
        return n;
    };
    
    const handleUnits = (n: number) => {
        if (n > 0) {
            str += a[n];
        }
        return n;
    };

    let n = Math.floor(num);

    n = handleCrores(n);
    n = handleLakhs(n);
    n = handleThousands(n);
    n = handleHundreds(n);
    n = handleTens(n);
    handleUnits(n);

    str = str.replace(/\s+/g, ' ').trim();
    str = str.charAt(0).toUpperCase() + str.slice(1);

    const decimalPart = Math.round((num % 1) * 100);
    if (decimalPart > 0) {
        str += ' and ' + decimalPart + '/100';
    }

    return str + ' Rupees only';
}

    