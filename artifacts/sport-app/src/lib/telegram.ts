import WebApp from '@twa-dev/sdk';

export interface TelegramUser {
  id: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  photo_url?: string;
}

const mockUser: TelegramUser = {
  id: "123456789",
  username: "test_user",
  first_name: "Тест",
  last_name: "Пользователь",
};

export const getTelegramUser = (): TelegramUser => {
  try {
    if (WebApp.initDataUnsafe?.user) {
      const user = WebApp.initDataUnsafe.user;
      return {
        id: user.id.toString(),
        username: user.username,
        first_name: user.first_name,
        last_name: user.last_name,
        photo_url: user.photo_url,
      };
    }
  } catch (e) {
    console.error("Error getting telegram user", e);
  }
  return mockUser;
};

export const initTelegramApp = () => {
  try {
    WebApp.ready();
    WebApp.expand();
  } catch (e) {
    console.error("Error initializing telegram app", e);
  }
};
