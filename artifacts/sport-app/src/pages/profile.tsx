import { Layout } from "@/components/layout";
import { getTelegramUser } from "@/lib/telegram";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Profile() {
  const user = getTelegramUser();

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Профиль</h1>
      </div>

      <div className="bg-[#131E2A] rounded-2xl p-6 flex flex-col items-center text-center shadow-lg border border-[#1F2937]">
        <Avatar className="w-24 h-24 mb-4 ring-4 ring-[#1F2937]">
          {user.photo_url ? (
            <AvatarImage src={user.photo_url} alt={user.first_name} />
          ) : null}
          <AvatarFallback className="bg-blue-600 text-white text-2xl font-bold">
            {user.first_name?.[0] || user.username?.[0] || "U"}
          </AvatarFallback>
        </Avatar>

        <h2 className="text-xl font-bold text-white mb-1">
          {user.first_name} {user.last_name}
        </h2>
        
        {user.username && (
          <p className="text-blue-400 font-medium">@{user.username}</p>
        )}
      </div>

      <div className="mt-8 bg-[#131E2A] rounded-2xl overflow-hidden border border-[#1F2937]">
        <div className="p-4 border-b border-[#1F2937]">
          <h3 className="font-semibold text-gray-200">О приложении</h3>
        </div>
        <div className="p-4 text-sm text-gray-400">
          <p className="mb-2">SportMeet — это агрегатор спортивных событий для активных людей.</p>
          <p>Здесь вы можете найти единомышленников для совместных тренировок, игр и пробежек.</p>
        </div>
      </div>
    </Layout>
  );
}
