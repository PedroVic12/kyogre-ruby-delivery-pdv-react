using HTTP

response = HTTP.get(
    "https://api.econodata.com.br/v4/companies/search",
    ["Authorization" => "Bearer YOUR_SECRET_TOKEN"];
    query = [
        "cnpj" => "47960950000121",
        "site" => "econodata.com.br",
        "email" => "contato@econodata.com.br",
        "raizCnpj" => "47960950",
        "incluir" => "cadastro",
        "incluir" => "contatosBasicos",
        "escopo" => "unidade",
        "campos" => "cadastro.razaoSocial",
        "campos" => "contatosBasicos.telefones",
        "limite" => "5"
    ]
)

println(String(response.body))



