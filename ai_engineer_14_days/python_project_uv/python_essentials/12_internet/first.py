from urllib import request

sample_url = "https://dummyjson.com"
the_page = request.urlopen(sample_url)
status = the_page.code
print(type(the_page))
print(status)
