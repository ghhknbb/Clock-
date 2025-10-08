export interface Alarm {
  id: string;
  time: string;
  label: string;
  repeat: number[];
  sound: string;
  snooze: boolean;
  vibration: boolean;
  enabled: boolean;
}

export interface NoticeView {
  userId: string;
  timestamp: string;
}

export interface AdminNotice {
  id: number;
  text: string;
  media_url: string | null;
  media_type: 'image' | 'video' | null;
  date: string | null;
  views?: NoticeView[];
}