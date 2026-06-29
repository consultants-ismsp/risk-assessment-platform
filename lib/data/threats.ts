// 원본 v4.0 HTML에서 그대로 옮긴 데이터. 값은 수정하지 않는다.
export interface Threat {
  name: string;
  score: number;
}

export const THREATS: Record<string, Threat> = {
  "GT-01": {
    "name": "검증/모니터링, 보고 절차 부재",
    "score": 3
  },
  "GT-02": {
    "name": "운영/접근통제 절차 미흡/부재",
    "score": 3
  },
  "GT-03": {
    "name": "전담조직, 책임자의 불명확/부재",
    "score": 3
  },
  "GT-04": {
    "name": "비상대책 미흡/부재",
    "score": 2
  },
  "GT-05": {
    "name": "백업운영 미흡/부재",
    "score": 3
  },
  "GT-06": {
    "name": "운영 및 테스트 데이터의 혼용 사용",
    "score": 3
  },
  "GT-07": {
    "name": "운영 영역과 테스트 영역에 대한 업무 분리 미흡",
    "score": 3
  },
  "GT-08": {
    "name": "직원 부족",
    "score": 2
  },
  "GT-09": {
    "name": "외부직원 통제 미흡",
    "score": 3
  },
  "GT-10": {
    "name": "교육 및 인식 부족",
    "score": 3
  },
  "GT-11": {
    "name": "보안 정책/지침 미흡/부재",
    "score": 3
  },
  "GT-12": {
    "name": "보안 문서(절차, 가이드, 운영매뉴얼 등) 미흡/부재",
    "score": 3
  },
  "GT-13": {
    "name": "저장 매체(USB, CD, HDD)에 대한 비인가 사용",
    "score": 4
  },
  "GT-14": {
    "name": "준거성 미흡",
    "score": 3
  },
  "IDT-01": {
    "name": "인가된 사용자/고객 위장 내부 공격",
    "score": 3
  },
  "IDT-02": {
    "name": "Trojan 프로그램 사용 공격",
    "score": 2
  },
  "ST-01": {
    "name": "화재, 홍수, 지진 등",
    "score": 1
  },
  "ST-02": {
    "name": "온도, 습도 조절장치 고장, 장애",
    "score": 1
  },
  "ST-03": {
    "name": "전원공급 실패(불완전한 전원 공급)",
    "score": 1
  },
  "ST-04": {
    "name": "네트워크 서비스 지연, 실패",
    "score": 4
  },
  "ST-05": {
    "name": "HW 서비스 실패(HW, OS)",
    "score": 4
  },
  "ST-06": {
    "name": "SW 서비스 실패(미들웨어, 프로그램)",
    "score": 4
  },
  "ST-07": {
    "name": "DB 서비스 실패",
    "score": 4
  },
  "ST-08": {
    "name": "네트워크 Traffic 과부하",
    "score": 4
  },
  "ST-09": {
    "name": "서버 과부하",
    "score": 3
  },
  "ST-10": {
    "name": "Email Bombing(&Spam)",
    "score": 3
  },
  "ST-11": {
    "name": "DoS(Denial of Service) 공격",
    "score": 3
  },
  "ST-12": {
    "name": "H/W 리소스 부족",
    "score": 3
  },
  "ST-13": {
    "name": "웜(Worm)",
    "score": 3
  },
  "ST-14": {
    "name": "바이러스",
    "score": 3
  },
  "ST-15": {
    "name": "스파이웨어/애드웨어",
    "score": 3
  },
  "ST-16": {
    "name": "불법소프트웨어 사용",
    "score": 3
  },
  "ST-17": {
    "name": "보안 업데이트 및 패치 미비",
    "score": 3
  },
  "CT-01": {
    "name": "중요정보 또는 문서 유출(책상, 휴지통, 복사기, PC 등)",
    "score": 3
  },
  "CT-02": {
    "name": "인터넷 스니핑을 통한 민감한 데이터 접근",
    "score": 3
  },
  "CT-03": {
    "name": "내부 네트워크 스니핑을 통한 민감한 데이터 접근",
    "score": 3
  },
  "CT-04": {
    "name": "사이트 위조(사용자 도용)",
    "score": 4
  },
  "CT-05": {
    "name": "Application 프로그램을 통한 개인정보 조회, 유출",
    "score": 4
  },
  "CT-06": {
    "name": "Client 프로그램 개인정보(cache 정보)의 조회, 유출",
    "score": 3
  },
  "IT-01": {
    "name": "정보의 의도적 변조 및 손상",
    "score": 4
  },
  "IT-02": {
    "name": "시스템 주요 파일 및 프로그램의 의도적 변조/손상",
    "score": 4
  },
  "AT-01": {
    "name": "Scanning 등을 통한 시스템 정보 수집",
    "score": 3
  },
  "AT-02": {
    "name": "네트워크 정보 수집",
    "score": 3
  },
  "AT-03": {
    "name": "비밀번호 추측 공격",
    "score": 2
  },
  "AT-04": {
    "name": "비밀번호 파일 접근",
    "score": 3
  },
  "AT-05": {
    "name": "사용자/프로그램 권한 상승",
    "score": 2
  },
  "AT-06": {
    "name": "취약한 파일(중요정보) 처리",
    "score": 5
  },
  "AT-07": {
    "name": "취약한 인증 및 세션 관리",
    "score": 3
  },
  "AT-08": {
    "name": "파일/디렉토리 취약한 권한 설정",
    "score": 3
  },
  "AT-09": {
    "name": "취약한 단말기 설정 관리",
    "score": 2
  },
  "AT-10": {
    "name": "네트워크 구성(접근통제 등)의 오류 이용",
    "score": 3
  },
  "AT-11": {
    "name": "OS(Unix/Win, PC 등) 설계 오류",
    "score": 2
  },
  "AT-12": {
    "name": "네트워크 프로토콜의 버그 이용",
    "score": 2
  },
  "AT-13": {
    "name": "비인가 시스템 접근(필터링 미설정, 방화벽 미설치 이용한 공격)",
    "score": 3
  },
  "AT-14": {
    "name": "시스템 보안설정 관리미흡",
    "score": 3
  },
  "AT-15": {
    "name": "비인가 PC의 사용",
    "score": 3
  },
  "AT-16": {
    "name": "검증 및 모니터링 부재",
    "score": 3
  },
  "AT-17": {
    "name": "취약한 웹서버 설정 이용 침투",
    "score": 4
  },
  "AT-18": {
    "name": "취약한 웹서버 설정 이용한 2차 서버 및 DB 침투",
    "score": 5
  },
  "AT-19": {
    "name": "입력 값 검증 부재 이용",
    "score": 4
  },
  "AT-20": {
    "name": "사무실, 전산실 등의 비인가 접근",
    "score": 3
  },
  "RT-01": {
    "name": "비인가 및 공격 행위 부인(Log 미설정 등)",
    "score": 3
  }
};
