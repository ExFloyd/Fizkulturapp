import { Layout } from "@/components/layout";
import { getTelegramUser } from "@/lib/telegram";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Profile() {
  const user = getTelegramUser();

  return (
    <Layout>
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-extrabold text-[#FBD25A] tracking-tight">Профиль</h1>
        <div className="flex items-center justify-center gap-1.5 mt-1">
          <span className="block w-6 h-[2px] bg-[#D71E1B] rounded-full" />
          <p className="text-[#666666] text-xs">Твой аккаунт</p>
          <span className="block w-6 h-[2px] bg-[#D71E1B] rounded-full" />
        </div>
      </div>

      <div className="bg-[#252525] rounded-2xl p-6 flex flex-col items-center text-center shadow-lg border border-[#333333] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#D71E1B]" />
        <Avatar className="w-24 h-24 mb-4 ring-4 ring-[#D71E1B]/30">
          {user.photo_url ? (
            <AvatarImage src={user.photo_url} alt={user.first_name} />
          ) : null}
          <AvatarFallback className="bg-[#D71E1B] text-white text-2xl font-bold">
            {user.first_name?.[0] || user.username?.[0] || "U"}
          </AvatarFallback>
        </Avatar>

        <h2 className="text-xl font-bold text-[#E8E8E8] mb-1">
          {user.first_name} {user.last_name}
        </h2>

        {user.username && (
          <p className="text-[#FBD25A] font-medium">@{user.username}</p>
        )}
      </div>

      <div className="mt-6 bg-[#252525] rounded-2xl overflow-hidden border border-[#333333]">
        <div className="p-4 border-b border-[#333333] flex items-center gap-2">
          <span className="block w-1 h-5 bg-[#D71E1B] rounded-full" />
          <h3 className="font-semibold text-[#E8E8E8]">О приложении</h3>
        </div>
        <div className="p-4 text-sm text-[#AAAAAA] leading-relaxed">
          <p className="mb-2">Физкультура — агрегатор спортивных событий для активных людей.</p>
          <p>Найди единомышленников для совместных тренировок, игр и пробежек.</p>
        </div>
      </div>
    </Layout>
  );
}
