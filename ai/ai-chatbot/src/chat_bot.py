import dotenv
import os
from openai import OpenAI

dotenv.load_dotenv()

llm = OpenAI(api_key=os.getenv("API_KEY"), base_url=os.getenv("BASE_URL"))


def bot(message):
    response = llm.chat.completions.create(
        model=os.getenv("MODEL"),
        messages=[{"role": "user", "content": message}],
        temperature=0.7,
        # max_tokens=255,
        max_tokens=1024,
    )
    return f"AI : {response.choices[0].message.content}"


def main():
    user_input = input("your question : ")
    bot_response = bot(user_input)
    print(bot_response)


if __name__ == "__main__":
    main()
