// 원본 v4.0 HTML에서 그대로 옮긴 데이터. 값은 수정하지 않는다.
export interface Law {
  name: string;
  article: string;
  url: string;
}

export interface AreaMapEntry {
  ismsp: { domain: string; items: string[] };
  laws: Law[];
}

export const AREA_MAP: Record<string, AreaMapEntry> = {
  "계정 관리": {
    "ismsp": {
      "domain": "2.5 인증 및 권한관리",
      "items": [
        "2.5.1 사용자 계정 관리",
        "2.5.3 사용자 인증",
        "2.5.4 비밀번호 관리",
        "2.5.5 특수 계정 및 권한 관리"
      ]
    },
    "laws": [
      {
        "name": "개인정보의 안전성 확보조치 기준",
        "article": "제5조(접근 권한의 관리)",
        "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
      },
      {
        "name": "개인정보의 안전성 확보조치 기준",
        "article": "제6조(접근통제)",
        "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
      },
      {
        "name": "전자금융감독규정",
        "article": "제13조(전산자료 보호대책)",
        "url": "https://www.law.go.kr/행정규칙/전자금융감독규정"
      },
      {
        "name": "개인정보 보호법",
        "article": "제29조(안전조치의무)",
        "url": "https://www.law.go.kr/법령/개인정보보호법"
      }
    ]
  },
  "접근 관리": {
    "ismsp": {
      "domain": "2.6 접근통제",
      "items": [
        "2.6.1 네트워크 접근",
        "2.6.2 정보시스템 접근",
        "2.6.7 인터넷 접속 통제"
      ]
    },
    "laws": [
      {
        "name": "개인정보의 안전성 확보조치 기준",
        "article": "제6조(접근통제)",
        "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
      },
      {
        "name": "전자금융감독규정",
        "article": "제15조(해킹 등 방지대책)",
        "url": "https://www.law.go.kr/행정규칙/전자금융감독규정"
      },
      {
        "name": "정보통신망 이용촉진 및 정보보호 등에 관한 법률",
        "article": "제28조(개인정보의 보호조치)",
        "url": "https://www.law.go.kr/법령/정보통신망이용촉진및정보보호등에관한법률"
      }
    ]
  },
  "웹·WAS 관리": {
    "ismsp": {
      "domain": "2.6 접근통제 · 2.10 시스템 및 서비스 보안관리",
      "items": [
        "2.6.3 응용프로그램 접근",
        "2.10.1 보안시스템 운영",
        "2.10.8 패치관리"
      ]
    },
    "laws": [
      {
        "name": "전자금융감독규정",
        "article": "제15조(해킹 등 방지대책)",
        "url": "https://www.law.go.kr/행정규칙/전자금융감독규정"
      },
      {
        "name": "개인정보의 안전성 확보조치 기준",
        "article": "제6조(접근통제)",
        "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
      }
    ]
  },
  "패치 관리": {
    "ismsp": {
      "domain": "2.10 시스템 및 서비스 보안관리 · 2.11 사고 예방 및 대응",
      "items": [
        "2.10.8 패치관리",
        "2.11.2 취약점 점검 및 조치"
      ]
    },
    "laws": [
      {
        "name": "전자금융감독규정",
        "article": "제15조(해킹 등 방지대책)",
        "url": "https://www.law.go.kr/행정규칙/전자금융감독규정"
      },
      {
        "name": "개인정보의 안전성 확보조치 기준",
        "article": "제9조(악성프로그램 등 방지)",
        "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
      }
    ]
  },
  "패치 및 로그 관리": {
    "ismsp": {
      "domain": "2.9 시스템 및 서비스 운영관리 · 2.10 시스템 및 서비스 보안관리",
      "items": [
        "2.9.4 로그 및 접속기록 관리",
        "2.10.8 패치관리",
        "2.11.2 취약점 점검 및 조치"
      ]
    },
    "laws": [
      {
        "name": "개인정보의 안전성 확보조치 기준",
        "article": "제8조(접속기록의 보관 및 점검)",
        "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
      },
      {
        "name": "전자금융감독규정",
        "article": "제15조(해킹 등 방지대책)",
        "url": "https://www.law.go.kr/행정규칙/전자금융감독규정"
      },
      {
        "name": "개인정보 보호법",
        "article": "제29조(안전조치의무)",
        "url": "https://www.law.go.kr/법령/개인정보보호법"
      }
    ]
  },
  "로그 관리": {
    "ismsp": {
      "domain": "2.9 시스템 및 서비스 운영관리",
      "items": [
        "2.9.4 로그 및 접속기록 관리",
        "2.9.5 로그 및 접속기록 점검"
      ]
    },
    "laws": [
      {
        "name": "개인정보의 안전성 확보조치 기준",
        "article": "제8조(접속기록의 보관 및 점검)",
        "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
      },
      {
        "name": "전자금융감독규정",
        "article": "제13조(전산자료 보호대책)",
        "url": "https://www.law.go.kr/행정규칙/전자금융감독규정"
      },
      {
        "name": "개인정보 보호법",
        "article": "제29조(안전조치의무)",
        "url": "https://www.law.go.kr/법령/개인정보보호법"
      }
    ]
  },
  "보안 설정": {
    "ismsp": {
      "domain": "2.10 시스템 및 서비스 보안관리 · 2.6 접근통제",
      "items": [
        "2.10.1 보안시스템 운영",
        "2.6.4 데이터베이스 접근"
      ]
    },
    "laws": [
      {
        "name": "전자금융감독규정",
        "article": "제15조(해킹 등 방지대책)",
        "url": "https://www.law.go.kr/행정규칙/전자금융감독규정"
      },
      {
        "name": "개인정보의 안전성 확보조치 기준",
        "article": "제7조(개인정보의 암호화)",
        "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
      }
    ]
  }
};

export const DEFAULT_MAP: AreaMapEntry = {
  "ismsp": {
    "domain": "2.10 시스템 및 서비스 보안관리",
    "items": [
      "2.10.1 보안시스템 운영",
      "2.11.2 취약점 점검 및 조치"
    ]
  },
  "laws": [
    {
      "name": "전자금융감독규정",
      "article": "제15조(해킹 등 방지대책)",
      "url": "https://www.law.go.kr/행정규칙/전자금융감독규정"
    },
    {
      "name": "개인정보의 안전성 확보조치 기준",
      "article": "제6조(접근통제)",
      "url": "https://www.law.go.kr/행정규칙/개인정보의안전성확보조치기준"
    }
  ]
};
