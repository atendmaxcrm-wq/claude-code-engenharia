"""Chave do Gemini do PROJETO. Nunca assumir: perguntar ao dono qual usar e exportar GEMINI_KEY_FILE (arquivo com a chave)
ou GEMINI_API_KEY."""
import os, sys, json
def gemini():
    if os.environ.get('GEMINI_API_KEY'): return os.environ['GEMINI_API_KEY'].strip()
    f = os.environ.get('GEMINI_KEY_FILE')
    if f:
        if f.endswith('.mcp.json'): return json.load(open(f))['mcpServers']['claude-code-memory']['env']['GEMINI_API_KEY']
        return open(f).read().strip()
    sys.exit('Defina a chave do Gemini do projeto: GEMINI_KEY_FILE=<arquivo> ou GEMINI_API_KEY (pergunte ao dono qual chave usar).')
def eleven():
    f = os.environ.get('ELEVEN_ENV', '/etc/elevenlabs/env')
    for l in open(f):
        if '=' in l and l.strip() and not l.startswith('#'): return l.split('=', 1)[1].strip().strip('"')
