import React, { useMemo } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Botao } from "@/components/Botao";
import { SeletorFarmaco } from "@/components/SeletorFarmaco";
import { useQuestionario } from "@/state/QuestionarioContext";
import { farmacosPorClasse, buscarFarmaco } from "@/data/farmacos";
import { espacamento } from "@/theme";

export default function TelaFarmaco() {
  const { respostas, atualizar, confirmarMedicamentoAtual } = useQuestionario();

  const farmacos = useMemo(
    () => (respostas.classeAtual ? farmacosPorClasse(respostas.classeAtual) : []),
    [respostas.classeAtual]
  );

  function selecionar(id: string) {
    atualizar({
      farmacoIdAtual: id,
      indicacaoIdAtual: null,
      condicaoAtendidaAtual: null,
      frequenciaDoseDiasAtual: null,
    });
  }

  function avancar() {
    const farmaco = buscarFarmaco(respostas.classeAtual, respostas.farmacoIdAtual);
    if (!farmaco) return;

    if (farmaco.indicacoes) {
      router.push("/questionario/indicacao");
    } else if (farmaco.condicaoClinica) {
      router.push("/questionario/condicao");
    } else if (farmaco.regra?.tipo === "suspender_intervalo_dose") {
      router.push("/questionario/frequencia");
    } else {
      confirmarMedicamentoAtual();
      router.push("/questionario/mais-medicamentos");
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.container}>
      <SeletorFarmaco
        farmacos={farmacos}
        selecionadoId={respostas.farmacoIdAtual}
        onSelecionar={selecionar}
      />
      <Botao titulo="Próximo" onPress={avancar} desabilitado={!respostas.farmacoIdAtual} />
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: {
    padding: espacamento.lg,
    gap: espacamento.lg,
  },
});
